import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import type { Quote } from "@/lib/quote/schema";

/**
 * 비고(Notion `비고`)와 입금 계좌(`siteConfig.issuer.bankAccount`) 카드 (FR-13).
 * 비고가 없으면 비고 항목만 생략하고 입금 계좌는 항상 표시합니다.
 */
export function QuoteRemarks({ note }: Pick<Quote, "note">) {
  return (
    <Card size="sm" className="print:break-inside-avoid">
      <CardHeader>
        <CardTitle>{note ? "비고 · 입금 계좌" : "입금 계좌"}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {note ? (
            <>
              <dt className="text-muted-foreground">비고</dt>
              {/* Notion에서 줄바꿈한 비고를 그대로 보여 준다. */}
              <dd className="wrap-anywhere break-keep whitespace-pre-line">{note}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">입금 계좌</dt>
          <dd className="wrap-anywhere tabular-nums">{siteConfig.issuer.bankAccount}</dd>
        </dl>
      </CardContent>
    </Card>
  );
}
