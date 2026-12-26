import { BadgeCheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/quote/format";
import type { Quote } from "@/lib/quote/schema";

/** 남은 일수가 이 값 이하이면 유효기간 옆에 D-n 배지를 표시합니다 (PRD §7.1). */
const DUE_SOON_DAYS = 7;

type QuoteHeaderProps = {
  quote: Pick<Quote, "title" | "quoteNumber" | "status">;
  /** 데스크톱 상단 우측 액션 (다운로드 버튼) */
  action?: React.ReactNode;
};

/** 로고·"견적서"·견적번호·제목과 승인 배지(FR-12)를 표시합니다. */
export function QuoteHeader({ quote, action }: QuoteHeaderProps) {
  const { logoPath, companyName } = siteConfig.issuer;

  return (
    <header className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        {logoPath ? (
          // eslint-disable-next-line @next/next/no-img-element -- 작은 정적 로고라 최적화가 필요 없습니다.
          <img src={logoPath} alt={companyName} className="mb-2 h-8 w-auto self-start" />
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-muted-foreground text-sm">
            견적서 · No. {quote.quoteNumber}
          </p>
          {quote.status === "승인" ? (
            // 색상만으로 구분하지 않도록 아이콘과 "승인됨" 텍스트를 함께 표시한다.
            <Badge>
              <BadgeCheckIcon data-icon="inline-start" aria-hidden />
              승인됨
            </Badge>
          ) : null}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere break-keep md:text-3xl">
          {quote.title}
        </h1>
      </div>
      {action ? (
        <div className="hidden shrink-0 md:block print:hidden">{action}</div>
      ) : null}
    </header>
  );
}

type QuoteRecipientProps = {
  quote: Pick<Quote, "clientName" | "contactName" | "issuedAt" | "validUntil">;
  /** 오늘(Asia/Seoul)부터 유효기간까지 남은 일수 */
  daysLeft: number;
};

/** 수신처(클라이언트·담당자)와 발행일·유효기간을 표시합니다. 유효기간이 임박하면 D-n 배지를 붙입니다. */
export function QuoteRecipient({ quote, daysLeft }: QuoteRecipientProps) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>수신</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">상호</dt>
          <dd className="font-medium wrap-anywhere break-keep">
            {quote.clientName} 귀하
          </dd>
          {quote.contactName ? (
            <>
              <dt className="text-muted-foreground">담당</dt>
              <dd className="wrap-anywhere break-keep">{quote.contactName}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">발행일</dt>
          <dd className="tabular-nums">{formatDate(quote.issuedAt)}</dd>
          <dt className="text-muted-foreground">유효기간</dt>
          <dd className="flex flex-wrap items-center gap-2 tabular-nums">
            {formatDate(quote.validUntil)}까지
            {daysLeft <= DUE_SOON_DAYS ? (
              <Badge variant="outline">
                {daysLeft === 0 ? "오늘 마감" : `D-${daysLeft}`}
              </Badge>
            ) : null}
          </dd>
        </dl>
      </CardContent>
    </Card>
  );
}
