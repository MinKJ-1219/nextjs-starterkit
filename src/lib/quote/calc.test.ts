import { describe, expect, it } from "vitest";

import { calcItemAmount, calcTotals } from "./calc";

describe("calcItemAmount", () => {
  it("수량 × 단가를 반환한다", () => {
    expect(calcItemAmount({ quantity: 3, unitPrice: 100_000 })).toBe(300_000);
  });

  it("수량이 0이면 0원이다", () => {
    expect(calcItemAmount({ quantity: 0, unitPrice: 55_500 })).toBe(0);
  });
});

describe("calcTotals", () => {
  it("PRD FR-03 예시값: 공급가액 355,500 / 부가세 35,550 / 합계 391,050", () => {
    const totals = calcTotals([
      { quantity: 3, unitPrice: 100_000 },
      { quantity: 1, unitPrice: 55_500 },
    ]);
    expect(totals).toEqual({ supplyAmount: 355_500, vat: 35_550, total: 391_050 });
  });

  it("품목이 없으면 모두 0이다", () => {
    expect(calcTotals([])).toEqual({ supplyAmount: 0, vat: 0, total: 0 });
  });

  it("부가세는 원 미만을 버린다", () => {
    // 공급가액 12,345 → 부가세 1,234.5 → 1,234
    expect(calcTotals([{ quantity: 1, unitPrice: 12_345 }])).toEqual({
      supplyAmount: 12_345,
      vat: 1_234,
      total: 13_579,
    });
  });

  it("부가세 10원 미만도 버린다 (공급가액 9원 → 부가세 0원)", () => {
    expect(calcTotals([{ quantity: 1, unitPrice: 9 }]).vat).toBe(0);
  });

  it("억 단위에서도 부동소수점 오차가 없다", () => {
    const totals = calcTotals([{ quantity: 7, unitPrice: 33_333_333 }]);
    expect(totals).toEqual({
      supplyAmount: 233_333_331,
      vat: 23_333_333,
      total: 256_666_664,
    });
  });
});
