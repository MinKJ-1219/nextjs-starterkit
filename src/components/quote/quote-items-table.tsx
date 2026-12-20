import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calcItemAmount } from "@/lib/quote/calc";
import { formatKrw, formatNumber } from "@/lib/quote/format";
import type { QuoteItem } from "@/lib/quote/schema";

/** 품목 표 (md 이상). 품목이 0개인 경우는 호출하는 쪽에서 안내 문구로 대체합니다. */
export function QuoteItemsTable({ items }: { items: QuoteItem[] }) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead scope="col" className="w-12 text-right">
            No
          </TableHead>
          <TableHead scope="col">품목명</TableHead>
          <TableHead scope="col" className="w-32">
            규격
          </TableHead>
          <TableHead scope="col" className="w-16 text-right">
            수량
          </TableHead>
          <TableHead scope="col" className="w-32 text-right">
            단가
          </TableHead>
          <TableHead scope="col" className="w-36 text-right">
            금액
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item, index) => (
          <TableRow key={index}>
            <TableCell className="text-muted-foreground text-right tabular-nums">
              {index + 1}
            </TableCell>
            <TableCell className="wrap-anywhere break-keep whitespace-normal">
              {item.name}
            </TableCell>
            <TableCell className="text-muted-foreground wrap-anywhere break-keep whitespace-normal">
              {item.spec ?? "-"}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatNumber(item.quantity)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatKrw(item.unitPrice)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatKrw(calcItemAmount(item))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
