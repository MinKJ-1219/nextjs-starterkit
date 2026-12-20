import type { QuoteItem } from "./schema";

/** 견적서 금액 합계. 모든 값은 원 단위 정수입니다. */
export type QuoteTotals = {
  /** 공급가액 (품목 금액의 합) */
  supplyAmount: number;
  /** 부가세 (공급가액의 10%, 원 미만 버림) */
  vat: number;
  /** 합계 (공급가액 + 부가세) */
  total: number;
};

/** 품목 한 행의 금액(수량 × 단가)을 계산합니다. */
export function calcItemAmount(item: Pick<QuoteItem, "quantity" | "unitPrice">): number {
  return item.quantity * item.unitPrice;
}

/**
 * 공급가액·부가세·합계를 계산합니다 (PRD FR-03). 웹과 PDF가 반드시 이 함수를 함께 사용합니다.
 * 부가세는 `× 0.1` 대신 정수 나눗셈으로 계산해 부동소수점 오차를 피합니다.
 */
export function calcTotals(
  items: ReadonlyArray<Pick<QuoteItem, "quantity" | "unitPrice">>
): QuoteTotals {
  const supplyAmount = items.reduce((sum, item) => sum + calcItemAmount(item), 0);
  const vat = Math.floor(supplyAmount / 10);
  return { supplyAmount, vat, total: supplyAmount + vat };
}
