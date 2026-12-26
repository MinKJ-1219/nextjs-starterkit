import "server-only";
import { isFullPage, isNotionClientError } from "@notionhq/client";
import { cacheLife, cacheTag } from "next/cache";

import { getServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { MAX_QUOTE_ITEMS, quoteSchema, type Quote } from "@/lib/quote/schema";
import { getDataSourceId, getNotionClient } from "./client";
import {
  ITEM_PROPS,
  QUOTE_PROPS,
  mapItemPage,
  mapQuotePage,
  readShareToken,
} from "./mappers";

/** 로그에 남길 토큰 앞부분. 토큰 전체는 기록하지 않습니다 (shrimp-rules §4.1). */
export function tokenPrefix(token: string): string {
  return token.slice(0, 6);
}

/**
 * `getQuoteByToken`이 원인을 이미 `logger.error`로 기록한 뒤 던지는 에러.
 * 호출하는 쪽은 이 에러면 다시 기록하지 않고, 그 밖의 예외(환경변수 누락 등)만 기록한다.
 */
export class QuoteLoadError extends Error {
  override name = "QuoteLoadError";
}

/**
 * Notion 호출 실패를 기록하고, 원본 메시지를 담지 않은 에러로 바꿔 던집니다 (P4-1).
 * Notion 에러 메시지에는 DB·페이지 ID가 들어갈 수 있으므로 코드·HTTP 상태만 남깁니다.
 */
function notionFailure(token: string, step: string, error: unknown): Error {
  const detail = isNotionClientError(error)
    ? { code: error.code, status: "status" in error ? error.status : undefined }
    : { code: error instanceof Error ? error.name : "unknown" };
  logger.error("Notion 조회 실패", { token: tokenPrefix(token), step, ...detail });
  return new QuoteLoadError(`Notion 조회 실패 (${step}: ${detail.code})`);
}

/**
 * 공유 토큰으로 견적서를 조회합니다 (FR-01).
 * - 없으면 `null`을 반환하고 이 결과도 캐시됩니다. 같은 토큰의 반복 요청만 막을 뿐, 매번 다른 토큰을
 *   대입하면 매번 Notion을 호출하므로 rate limit 대응은 별도로 필요합니다 (ROADMAP §6).
 * - 같은 토큰을 가진 견적서가 여러 건이면 다른 견적서가 노출되지 않도록 `null`(404)로 처리합니다.
 * - 공개 상태·만료 판정은 하지 않습니다. 현재 시각이 캐시에 고정되지 않도록 호출하는 쪽(요청 시점)에서 판정하세요.
 * - Notion 응답이 스키마와 맞지 않으면 누락 필드명을 `logger.error`로 남기고 에러를 던집니다 (FR-07).
 */
export async function getQuoteByToken(token: string): Promise<Quote | null> {
  "use cache";
  cacheLife("quote");
  cacheTag(`quote:${token}`);

  const env = getServerEnv();
  const notion = getNotionClient();
  const [quotesDataSourceId, itemsDataSourceId] = await Promise.all([
    getDataSourceId(env.NOTION_QUOTES_DB_ID),
    getDataSourceId(env.NOTION_ITEMS_DB_ID),
  ]).catch((error: unknown) => {
    throw notionFailure(token, "data-source", error);
  });

  logger.debug("Notion 견적서 조회", { token: tokenPrefix(token) });
  const quoteResult = await notion.dataSources
    .query({
      data_source_id: quotesDataSourceId,
      filter: { property: QUOTE_PROPS.shareToken, rich_text: { equals: token } },
      page_size: 2,
    })
    .catch((error: unknown) => {
      throw notionFailure(token, "quote", error);
    });
  // Notion 텍스트 비교 방식(대소문자 등)에 기대지 않도록 앱에서 토큰을 한 번 더 정확히 비교한다.
  const pages = quoteResult.results
    .filter(isFullPage)
    .filter((candidate) => readShareToken(candidate) === token);
  const page = pages[0];
  if (!page) return null;
  if (pages.length > 1) {
    // 견적서를 복제하면 토큰도 복사된다. 어느 쪽을 보여 줄지 정할 수 없으므로 404로 처리하고 알린다.
    logger.error("같은 공유 토큰을 가진 견적서가 여러 건입니다", {
      token: tokenPrefix(token),
    });
    return null;
  }

  const itemResult = await notion.dataSources
    .query({
      data_source_id: itemsDataSourceId,
      filter: { property: ITEM_PROPS.quote, relation: { contains: page.id } },
      // 순서 오름차순, 순서가 비어 있으면 생성 시각 순 (PRD §5.2)
      sorts: [
        { property: ITEM_PROPS.order, direction: "ascending" },
        { timestamp: "created_time", direction: "ascending" },
      ],
      page_size: MAX_QUOTE_ITEMS,
    })
    .catch((error: unknown) => {
      throw notionFailure(token, "items", error);
    });

  const draft = {
    ...mapQuotePage(page),
    items: itemResult.results.filter(isFullPage).map(mapItemPage),
  };
  const parsed = quoteSchema.safeParse(draft);
  if (!parsed.success || itemResult.has_more) {
    const fields = parsed.success
      ? [`items(>${MAX_QUOTE_ITEMS})`]
      : [...new Set(parsed.error.issues.map((issue) => issue.path.join(".")))];
    logger.error("견적서 데이터 검증 실패", { token: tokenPrefix(token), fields });
    // 클라이언트에는 error.tsx의 일반 문구만 노출되며, 이 메시지에도 Notion 원본 값은 담지 않는다.
    throw new QuoteLoadError(`견적서 데이터 검증 실패: ${fields.join(", ")}`);
  }
  return parsed.data;
}
