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
