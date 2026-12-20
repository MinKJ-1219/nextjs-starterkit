import type { QuoteStatus } from "./schema";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Asia/Seoul 오프셋. 한국은 서머타임이 없어 +09:00으로 고정이므로
 * 서버 시간대(Vercel은 UTC)와 무관하게 같은 결과를 냅니다.
 */
const SEOUL_OFFSET = "+09:00";

/** 클라이언트에게 공개하는 상태. 그 외 상태는 존재하지 않는 토큰과 같은 404로 처리합니다 (FR-02). */
const PUBLIC_STATUSES: ReadonlySet<QuoteStatus> = new Set<QuoteStatus>(["발송", "승인"]);

/** 공유 토큰 형식: `crypto.randomBytes(16).toString("base64url")` = 22자 (FR-01). */
const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{22}$/;

/** 공유 토큰 형식이 맞는지 검사합니다. 틀리면 Notion을 호출하지 않고 바로 404로 처리합니다. */
export function isValidShareToken(token: string): boolean {
  return SHARE_TOKEN_PATTERN.test(token);
}

/** 견적서가 공개 상태(`발송`·`승인`)인지 판정합니다. */
export function isPublic(status: QuoteStatus): boolean {
  return PUBLIC_STATUSES.has(status);
}

/** "YYYY-MM-DD" 날짜가 Asia/Seoul에서 시작되는 순간(00:00:00)의 epoch ms. */
function startOfSeoulDay(date: string): number {
  return Date.parse(`${date}T00:00:00${SEOUL_OFFSET}`);
}

/**
 * 유효기간이 지났는지 판정합니다 (FR-05). 유효기간 당일 23:59:59(Asia/Seoul)까지 유효합니다.
 * `now`는 요청 시점에 주입합니다 — `"use cache"` 함수 안에서 호출하지 말 것.
 */
export function isExpired(validUntil: string, now: Date): boolean {
  return now.getTime() >= startOfSeoulDay(validUntil) + DAY_MS;
}

/** `now`가 속한 Asia/Seoul 기준 날짜를 "YYYY-MM-DD"로 반환합니다. */
export function toSeoulDate(now: Date): string {
  // 오프셋만큼 이동한 뒤 UTC 날짜를 읽으면 서울 날짜가 됩니다.
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * 오늘(Asia/Seoul)부터 유효기간까지 남은 일수. 당일이면 0, 지났으면 음수입니다 (D-n 표시용).
 */
export function daysUntil(validUntil: string, now: Date): number {
  const today = toSeoulDate(now);
  return Math.round((startOfSeoulDay(validUntil) - startOfSeoulDay(today)) / DAY_MS);
}
