import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calcTotals } from "@/lib/quote/calc";
import type { Quote } from "@/lib/quote/schema";
import { DownloadButton, MobileDownloadBar } from "./download-button";
import { QuoteHeader, QuoteRecipient } from "./quote-header";
import { QuoteIssuer } from "./quote-issuer";
import { QuoteItemsList } from "./quote-items-list";
import { QuoteItemsTable } from "./quote-items-table";
import { QuoteRemarks } from "./quote-remarks";
import { QuoteTotalDetails, QuoteTotalSummary } from "./quote-totals";

type QuoteViewProps = {
  quote: Quote;
  token: string;
  /** 오늘(Asia/Seoul)부터 유효기간까지 남은 일수. 요청 시점에 계산해 넘깁니다. */
  daysLeft: number;
};

/** 견적서 상세 화면 조립 (FR-01, FR-03, FR-08, FR-10~13). 인쇄 시 A4 폭에 맞춰 데스크톱 배치로 출력합니다. */
export function QuoteView({ quote, token, daysLeft }: QuoteViewProps) {
  const totals = calcTotals(quote.items);
  const hasItems = quote.items.length > 0;

  return (
    <>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 pt-6 pb-28 md:gap-6 md:pt-10 md:pb-12 print:max-w-none print:gap-4 print:p-0">
        <QuoteHeader quote={quote} action={<DownloadButton token={token} />} />
        <QuoteTotalSummary totals={totals} />
        <div className="grid gap-4 md:grid-cols-2 md:gap-6 print:grid-cols-2 print:gap-4">
          <QuoteRecipient quote={quote} daysLeft={daysLeft} />
          <QuoteIssuer />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>품목</CardTitle>
          </CardHeader>
          <CardContent>
            {hasItems ? (
              <>
                {/* 인쇄 폭(A4)은 md보다 좁으므로 인쇄 시에는 항상 표를 쓴다. */}
                <div className="hidden md:block print:block">
                  <QuoteItemsTable items={quote.items} />
                </div>
                <div className="md:hidden print:hidden">
                  <QuoteItemsList items={quote.items} />
                </div>
              </>
            ) : (
              <p className="text-muted-foreground py-6 text-center text-sm">
                등록된 품목이 없습니다
              </p>
            )}
          </CardContent>
        </Card>

        <QuoteTotalDetails totals={totals} />
        <QuoteRemarks note={quote.note} />
      </div>
      <MobileDownloadBar token={token} />
    </>
  );
}
