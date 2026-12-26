import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { QuoteExpired } from "@/components/quote/quote-expired";
import { QuoteView } from "@/components/quote/quote-view";
import { logger } from "@/lib/logger";
import { getQuoteByToken, tokenPrefix } from "@/lib/notion/quotes";
import type { Quote } from "@/lib/quote/schema";
import { daysUntil, isExpired, isPublic, isValidShareToken } from "@/lib/quote/status";

/**
 * 빌드 시 프리렌더할 샘플 파라미터.
 * `cacheComponents`에서는 샘플이 하나라도 있어야 `params`를 Suspense 밖에서 읽을 수 있고,
 * 그래야 스트리밍 전에 `notFound()`가 실행되어 실제 HTTP 404가 나간다 (Suspense 안에서 호출하면 200).
 * 형식이 틀린 값이라 빌드 중 Notion을 호출하지 않고 404로 프리렌더된다.
 */
export function generateStaticParams() {
  return [{ token: "prerender-sample" }];
}

/** 견적서 상세 (FR-01, FR-02, FR-05). 접근 판정은 스트리밍 전에, 만료 판정은 요청 시점에 한다. */
export default async function QuotePage({ params }: PageProps<"/q/[token]">) {
  const { token } = await params;
  // 형식이 틀린 토큰은 Notion 호출 없이 404 (토큰 존재 여부를 드러내지 않도록 같은 404 화면 사용)
  if (!isValidShareToken(token)) notFound();

  const quote = await getQuoteByToken(token);
  if (!quote || !isPublic(quote.status)) notFound();

  return (
    <Suspense fallback={null}>
      <QuoteContent quote={quote} token={token} />
    </Suspense>
  );
}

/** 요청 시점의 현재 시각으로 만료 여부를 판정해 상세 또는 만료 화면을 렌더링합니다. */
async function QuoteContent({ quote, token }: { quote: Quote; token: string }) {
  // 현재 시각은 프리렌더·캐시에 고정되면 안 되므로 요청이 들어온 뒤에 읽는다.
  await connection();
  const now = new Date();
  const expired = isExpired(quote.validUntil, now);
  // KPI(열람 대비 다운로드율) 집계용 이벤트. 프로덕션은 LOG_LEVEL=info일 때 출력된다 (P4-2).
  logger.info("quote.view", { token: tokenPrefix(token), expired });

  if (expired) {
    return <QuoteExpired quoteNumber={quote.quoteNumber} validUntil={quote.validUntil} />;
  }
  return (
    <QuoteView quote={quote} token={token} daysLeft={daysUntil(quote.validUntil, now)} />
  );
}
