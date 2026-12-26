const krwNumberFormat = new Intl.NumberFormat("ko-KR");

/** 원 단위 정수를 "391,050원" 형식으로 표시합니다. 웹·PDF 공용. */
export function formatKrw(amount: number): string {
  return `${krwNumberFormat.format(amount)}원`;
}

/** 원 단위 없이 천 단위 구분 기호만 붙인 숫자 (표의 수량·단가 열 등). */
export function formatNumber(value: number): string {
  return krwNumberFormat.format(value);
}

/**
 * "YYYY-MM-DD"를 "2026. 11. 15." 형식으로 표시합니다.
 * `Date`로 변환하지 않고 문자열을 분해하므로 서버 시간대에 따라 날짜가 밀리지 않습니다.
 */
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${year}. ${Number(month)}. ${Number(day)}.`;
}

const KOREAN_DIGITS = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"] as const;
/** 네 자리 묶음 안의 자리 단위 (일·십·백·천) */
const SMALL_UNITS = ["", "십", "백", "천"] as const;
/** 네 자리 묶음 단위. Number.MAX_SAFE_INTEGER(약 9천조)까지 표현하면 충분하다. */
const LARGE_UNITS = ["", "만", "억", "조"] as const;

/**
 * 0~9999를 한글로 읽습니다. 십·백·천 앞의 "일"은 생략합니다 (1,050 → "천오십").
 * 0이면 빈 문자열을 반환합니다.
 */
function readFourDigits(value: number): string {
  let result = "";
  for (let position = 3; position >= 0; position -= 1) {
    const digit = Math.floor(value / 10 ** position) % 10;
    if (digit === 0) continue;
    const digitText = digit === 1 && position > 0 ? "" : KOREAN_DIGITS[digit];
    result += digitText + SMALL_UNITS[position];
  }
  return result;
}

/**
 * 원 단위 정수를 견적서 관행의 한글 금액으로 표시합니다 (PRD §7.2, P3-4).
 * 예: 391,050 → "일금 삼십구만천오십원정", 10,000 → "일금 일만원정", 0 → "일금 영원정".
 * 만·억·조 앞의 "일"은 위·변조 방지 관행에 따라 생략하지 않습니다.
 */
export function formatKrwInWords(amount: number): string {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError("금액은 0 이상의 안전한 정수여야 합니다.");
  }
  if (amount === 0) return "일금 영원정";

  let words = "";
  let rest = amount;
  for (let group = 0; rest > 0; group += 1) {
    const chunk = rest % 10_000;
    rest = Math.floor(rest / 10_000);
    if (chunk === 0) continue;
    // 네 자리 묶음이 정확히 1이면 "일만"처럼 "일"을 붙인다 (천 단위의 "일" 생략 규칙과 구분).
    const chunkText = chunk === 1 && group > 0 ? "일" : readFourDigits(chunk);
    words = chunkText + LARGE_UNITS[group] + words;
  }
  return `일금 ${words}원정`;
}
