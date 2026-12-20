import { calcItemAmount } from "@/lib/quote/calc";
import { formatKrw, formatNumber } from "@/lib/quote/format";
import type { QuoteItem } from "@/lib/quote/schema";

/** 품목 카드 목록 (md 미만). 375px에서 가로 스크롤 없이 표시합니다 (FR-08). */
export function QuoteItemsList({ items }: { items: QuoteItem[] }) {
  return (
    <ol className="divide-y">
      {items.map((item, index) => (
        <li key={index} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
          <div className="flex gap-2">
            <span className="text-muted-foreground w-6 shrink-0 text-sm tabular-nums">
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="font-medium wrap-anywhere break-keep">{item.name}</p>
              {item.spec ? (
                <p className="text-muted-foreground text-sm wrap-anywhere break-keep">
                  {item.spec}
                </p>
              ) : null}
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
                <span className="text-muted-foreground tabular-nums">
                  {formatKrw(item.unitPrice)} × {formatNumber(item.quantity)}
                </span>
                <span className="font-medium tabular-nums">
                  {formatKrw(calcItemAmount(item))}
                </span>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
