import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { QuoteTotals } from "@/lib/quote/calc";
import { formatKrw } from "@/lib/quote/format";

/** 합계 요약 카드. 모바일 첫 화면에서 보이도록 품목 표보다 위에 둡니다 (PRD §7.1). */
export function QuoteTotalSummary({ totals }: { totals: QuoteTotals }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1">
        <p className="text-muted-foreground text-sm">합계 금액 (부가세 포함)</p>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {formatKrw(totals.total)}
        </p>
      </CardContent>
    </Card>
  );
}

/** 공급가액·부가세·합계 상세. 숫자는 우측 정렬·고정폭 숫자로 표시합니다. */
export function QuoteTotalDetails({ totals }: { totals: QuoteTotals }) {
  return (
    <Card size="sm">
      <CardContent>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">공급가액</dt>
            <dd className="tabular-nums">{formatKrw(totals.supplyAmount)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">부가세 (10%)</dt>
            <dd className="tabular-nums">{formatKrw(totals.vat)}</dd>
          </div>
          <Separator />
          <div className="flex justify-between gap-4 text-base font-semibold">
            <dt>합계</dt>
            <dd className="tabular-nums">{formatKrw(totals.total)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
