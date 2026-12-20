import "server-only";
import { isFullPage } from "@notionhq/client";
import { cacheLife, cacheTag } from "next/cache";

import { getServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { MAX_QUOTE_ITEMS, quoteSchema, type Quote } from "@/lib/quote/schema";
import { getDataSourceId, getNotionClient } from "./client";
import { ITEM_PROPS, QUOTE_PROPS, mapItemPage, mapQuotePage } from "./mappers";

/** 로그에 남길 토큰 앞부분. 토큰 전체는 기록하지 않습니다 (shrimp-rules §4.1). */
function tokenPrefix(token: string): string {
  return token.slice(0, 6);
}

/**
 * 공유 토큰으로 견적서를 조회합니다 (FR-01).
 * - 없으면 `null`을 반환하고 이 결과도 캐시되어, 무작위 토큰 대입이 Notion 호출로 이어지지 않습니다.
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
  ]);

  logger.debug("Notion 견적서 조회", { token: tokenPrefix(token) });
  const quoteResult = await notion.dataSources.query({
    data_source_id: quotesDataSourceId,
    filter: { property: QUOTE_PROPS.shareToken, rich_text: { equals: token } },
    page_size: 2,
  });
  const pages = quoteResult.results.filter(isFullPage);
  const page = pages[0];
  if (!page) return null;
  if (pages.length > 1) {
    logger.warn("같은 공유 토큰을 가진 견적서가 여러 건입니다", {
      token: tokenPrefix(token),
    });
  }

  const itemResult = await notion.dataSources.query({
    data_source_id: itemsDataSourceId,
    filter: { property: ITEM_PROPS.quote, relation: { contains: page.id } },
    // 순서 오름차순, 순서가 비어 있으면 생성 시각 순 (PRD §5.2)
    sorts: [
      { property: ITEM_PROPS.order, direction: "ascending" },
      { timestamp: "created_time", direction: "ascending" },
    ],
    page_size: MAX_QUOTE_ITEMS,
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
    throw new Error(`견적서 데이터 검증 실패: ${fields.join(", ")}`);
  }
  return parsed.data;
}
