import { describe, expect, it } from "vitest";

import { formatDate, formatKrw, formatNumber } from "./format";

describe("formatKrw", () => {
  it("천 단위 구분 기호와 '원'을 붙인다", () => {
    expect(formatKrw(391_050)).toBe("391,050원");
    expect(formatKrw(0)).toBe("0원");
    expect(formatKrw(123_456_789)).toBe("123,456,789원");
  });
});

describe("formatNumber", () => {
  it("천 단위 구분 기호만 붙인다", () => {
    expect(formatNumber(1_000)).toBe("1,000");
    expect(formatNumber(7)).toBe("7");
  });
});

describe("formatDate", () => {
  it("YYYY-MM-DD를 'YYYY. M. D.'로 표시한다", () => {
    expect(formatDate("2026-11-05")).toBe("2026. 11. 5.");
    expect(formatDate("2027-01-19")).toBe("2027. 1. 19.");
  });
});
