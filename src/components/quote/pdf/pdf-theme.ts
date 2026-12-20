/**
 * PDF 전용 스타일 상수. PDF는 다크 모드와 무관하게 항상 라이트 색상을 씁니다 (FR-15).
 *
 * 주의 — 토큰 변경 시 함께 수정: `src/app/globals.css`의 `:root`(라이트) 값을 hex로 옮긴 것입니다.
 * react-pdf는 oklch를 지원하지 않으므로 sRGB hex로 변환해 둡니다.
 */
export const pdfColors = {
  /** --foreground: oklch(0.145 0 0) */
  foreground: "#0a0a0a",
  /** --primary: oklch(0.205 0 0) */
  primary: "#171717",
  /** --muted: oklch(0.97 0 0) — 표 머리글 배경 (PRD §7.2) */
  muted: "#f5f5f5",
  /** --muted-foreground: oklch(0.556 0 0) */
  mutedForeground: "#737373",
  /** --border: oklch(0.922 0 0) */
  border: "#e5e5e5",
  /** --background: oklch(1 0 0) */
  background: "#ffffff",
} as const;

/** 1mm = 72/25.4pt */
const MM = 72 / 25.4;

/** A4 세로, 여백 20mm, 본문 9pt (PRD §7.2) */
export const pdfLayout = {
  /** A4 세로 높이(pt) */
  pageHeight: 841.89,
  pagePadding: 20 * MM,
  /** 하단 페이지 번호가 들어갈 여백 */
  pagePaddingBottom: 24 * MM,
  /** 페이지 번호 기준선의 하단 여백 */
  pageNumberBottom: 10 * MM,
  bodyFontSize: 9,
  smallFontSize: 8,
  titleFontSize: 20,
  totalFontSize: 14,
} as const;

/** `register-fonts.ts`에서 등록하는 폰트 패밀리 이름 */
export const PDF_FONT_FAMILY = "Pretendard";
