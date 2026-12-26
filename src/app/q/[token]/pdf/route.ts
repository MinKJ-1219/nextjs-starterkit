import type { NextRequest } from "next/server";
import { connection } from "next/server";

import { renderQuotePdf } from "@/components/quote/pdf/quote-pdf";
import { logger } from "@/lib/logger";
import { QuoteLoadError, getQuoteByToken, tokenPrefix } from "@/lib/notion/quotes";
import type { Quote } from "@/lib/quote/schema";
import { isExpired, isPublic, isValidShareToken } from "@/lib/quote/status";

/** 모든 PDF 응답에 붙이는 헤더. 토큰 URL이 공유 캐시·검색엔진에 남지 않게 합니다 (FR-06). */
const BASE_HEADERS = {
  // next.config.ts의 /q/* 헤더와 같은 값으로 맞춘다.
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "private, no-store",
} as const;

/** 파일명에 쓸 수 없는 문자(Windows·macOS 금지 문자, 제어 문자)를 `_`로 바꿉니다. */
function sanitizeFileNamePart(value: string): string {
  return value.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, "_").trim();
}

/** RFC 5987 `filename*` 값. encodeURIComponent가 남기는 '()*! 도 인코딩합니다. */
function encodeRfc5987(value: string): string {
  return encodeURIComponent(value).replace(
    /['()*!]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

/** `attachment; filename="quote.pdf"; filename*=UTF-8''견적서_<번호>_<클라이언트>.pdf` */
function contentDisposition(quote: Quote): string {
  const fileName = `견적서_${sanitizeFileNamePart(quote.quoteNumber)}_${sanitizeFileNamePart(quote.clientName)}.pdf`;
  return `attachment; filename="quote.pdf"; filename*=UTF-8''${encodeRfc5987(fileName)}`;
}

/** 텍스트 오류 응답. 웹 404 화면과 마찬가지로 존재 여부를 구분하는 문구를 쓰지 않습니다. */
function textResponse(status: 404 | 410 | 500, message: string): Response {
  return new Response(message, {
    status,
    headers: { ...BASE_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
  });
}

/** 서버 오류 안내. 원인(Notion 메시지·누락 필드명)은 응답에 담지 않고 logger.error로만 남깁니다. */
const SERVER_ERROR_MESSAGE = "견적서를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";

/** 견적서 PDF 다운로드 (FR-04). 만료 시 410, 비공개·없음·형식 오류는 404, 조회·생성 실패는 500. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/q/[token]/pdf">) {
  const { token } = await ctx.params;
  if (!isValidShareToken(token)) {
    return textResponse(404, "견적서를 찾을 수 없습니다. 링크를 다시 확인해 주세요.");
  }

  let quote: Quote | null;
  try {
    quote = await getQuoteByToken(token);
  } catch (error) {
    // Notion 장애·데이터 검증 실패(QuoteLoadError)는 getQuoteByToken이 이미 기록했다.
    // 그 밖의 예외(환경변수 누락 등)는 여기서 잡으면 onRequestError에 닿지 않으므로 직접 기록한다.
    if (!(error instanceof QuoteLoadError)) {
      logger.error("견적서 조회 실패", {
        token: tokenPrefix(token),
        error: error instanceof Error ? error.name : "unknown",
      });
    }
    return textResponse(500, SERVER_ERROR_MESSAGE);
  }
  if (!quote || !isPublic(quote.status)) {
    return textResponse(404, "견적서를 찾을 수 없습니다. 링크를 다시 확인해 주세요.");
  }

  // 만료 판정은 캐시 밖, 요청 시점의 현재 시각으로 한다.
  await connection();
  if (isExpired(quote.validUntil, new Date())) {
    logger.info("quote.download", { token: tokenPrefix(token), result: "expired" });
    return textResponse(410, "유효기간이 지난 견적서입니다.");
  }

  const startedAt = performance.now();
  let pdf: Buffer;
  try {
    pdf = await renderQuotePdf(quote);
  } catch (error) {
    logger.error("PDF 생성 실패", {
      token: tokenPrefix(token),
      items: quote.items.length,
      error: error instanceof Error ? error.name : "unknown",
    });
    return textResponse(500, SERVER_ERROR_MESSAGE);
  }
  // KPI(다운로드율) 집계용 이벤트. 프로덕션은 LOG_LEVEL=info일 때 출력된다 (P4-2).
  logger.info("quote.download", {
    token: tokenPrefix(token),
    result: "ok",
    items: quote.items.length,
    bytes: pdf.byteLength,
    ms: Math.round(performance.now() - startedAt),
  });

  return new Response(new Uint8Array(pdf), {
    headers: {
      ...BASE_HEADERS,
      "Content-Type": "application/pdf",
      "Content-Disposition": contentDisposition(quote),
    },
  });
}
