import { describe, expect, it } from "vitest";

import { daysUntil, isExpired, isPublic, isValidShareToken, toSeoulDate } from "./status";

describe("isValidShareToken", () => {
  it("22자 base64url 토큰만 허용한다", () => {
    expect(isValidShareToken("taHUy-Yt6cJiSTsLscaFgA")).toBe(true);
    expect(isValidShareToken("abc_DEF-123456789012345".slice(0, 22))).toBe(true);
  });

  it("길이가 다르거나 허용되지 않는 문자가 있으면 거부한다", () => {
    expect(isValidShareToken("")).toBe(false);
    expect(isValidShareToken("taHUy-Yt6cJiSTsLscaFg")).toBe(false); // 21자
    expect(isValidShareToken("taHUy-Yt6cJiSTsLscaFgAA")).toBe(false); // 23자
    expect(isValidShareToken("taHUy+Yt6cJiSTsLscaFgA")).toBe(false); // base64 문자 +
    expect(isValidShareToken("taHUy/Yt6cJiSTsLscaFgA")).toBe(false);
    expect(isValidShareToken("prerender-sample")).toBe(false);
  });
});

describe("isPublic", () => {
  it("발송·승인만 공개한다", () => {
    expect(isPublic("발송")).toBe(true);
    expect(isPublic("승인")).toBe(true);
    expect(isPublic("작성중")).toBe(false);
    expect(isPublic("만료")).toBe(false);
  });
});

describe("isExpired (Asia/Seoul)", () => {
  it("유효기간 당일 23:59:59(KST)까지는 유효하다", () => {
    expect(isExpired("2026-11-10", new Date("2026-11-10T23:59:59+09:00"))).toBe(false);
    expect(isExpired("2026-11-10", new Date("2026-11-10T23:59:59.999+09:00"))).toBe(
      false
    );
  });

  it("다음 날 00:00:00(KST)부터 만료다", () => {
    expect(isExpired("2026-11-10", new Date("2026-11-11T00:00:00+09:00"))).toBe(true);
  });

  it("서버가 UTC여도 KST 기준으로 판정한다", () => {
    // UTC 2026-11-10T15:00:00Z = KST 2026-11-11 00:00:00 → 만료
    expect(isExpired("2026-11-10", new Date("2026-11-10T15:00:00Z"))).toBe(true);
    // UTC 2026-11-10T14:59:59Z = KST 2026-11-10 23:59:59 → 유효
    expect(isExpired("2026-11-10", new Date("2026-11-10T14:59:59Z"))).toBe(false);
  });

  it("발행 전·한참 전은 유효하다", () => {
    expect(isExpired("2027-01-19", new Date("2026-12-26T12:00:00+09:00"))).toBe(false);
  });
});

describe("toSeoulDate", () => {
  it("UTC 자정 전후를 서울 날짜로 바꾼다", () => {
    expect(toSeoulDate(new Date("2026-12-31T14:59:59Z"))).toBe("2026-12-31");
    expect(toSeoulDate(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
  });
});

describe("daysUntil", () => {
  const now = new Date("2026-12-26T09:00:00+09:00");

  it("당일이면 0, 내일이면 1, 지났으면 음수다", () => {
    expect(daysUntil("2026-12-26", now)).toBe(0);
    expect(daysUntil("2026-12-27", now)).toBe(1);
    expect(daysUntil("2026-12-25", now)).toBe(-1);
  });

  it("월·연도 경계를 넘어도 정확하다", () => {
    expect(daysUntil("2027-01-02", now)).toBe(7);
  });

  it("KST 자정 직전에도 서울 날짜 기준으로 센다", () => {
    // KST 2026-12-26 23:59 → 내일까지 1일
    expect(daysUntil("2026-12-27", new Date("2026-12-26T14:59:00Z"))).toBe(1);
  });
});
