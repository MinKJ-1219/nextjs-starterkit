import { describe, expect, it } from "vitest";

import { formatDate, formatKrw, formatKrwInWords, formatNumber } from "./format";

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

describe("formatKrwInWords", () => {
  it("PRD 예시: 391,050 → 일금 삼십구만천오십원정", () => {
    expect(formatKrwInWords(391_050)).toBe("일금 삼십구만천오십원정");
  });

  it("0원은 '영원'이다", () => {
    expect(formatKrwInWords(0)).toBe("일금 영원정");
  });

  it("십·백·천 앞의 '일'은 생략한다", () => {
    expect(formatKrwInWords(1)).toBe("일금 일원정");
    expect(formatKrwInWords(10)).toBe("일금 십원정");
    expect(formatKrwInWords(111)).toBe("일금 백십일원정");
    expect(formatKrwInWords(1_000)).toBe("일금 천원정");
  });

  it("만·억·조 앞의 '일'은 남긴다", () => {
    expect(formatKrwInWords(10_000)).toBe("일금 일만원정");
    expect(formatKrwInWords(100_000_000)).toBe("일금 일억원정");
    expect(formatKrwInWords(1_000_000_000_000)).toBe("일금 일조원정");
  });

  it("중간의 빈 자리·빈 묶음을 건너뛴다", () => {
    expect(formatKrwInWords(100_010)).toBe("일금 십만십원정");
    expect(formatKrwInWords(100_000_001)).toBe("일금 일억일원정");
    expect(formatKrwInWords(110_000)).toBe("일금 십일만원정");
  });

  it("1억 이상 경계 값", () => {
    expect(formatKrwInWords(99_999_999)).toBe("일금 구천구백구십구만구천구백구십구원정");
    expect(formatKrwInWords(123_456_789)).toBe(
      "일금 일억이천삼백사십오만육천칠백팔십구원정"
    );
  });

  it("음수·소수·안전 범위 밖 값은 거부한다", () => {
    expect(() => formatKrwInWords(-1)).toThrow(RangeError);
    expect(() => formatKrwInWords(1.5)).toThrow(RangeError);
    expect(() => formatKrwInWords(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });
});
