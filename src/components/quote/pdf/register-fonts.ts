import "server-only";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

import { PDF_FONT_FAMILY } from "./pdf-theme";

/**
 * Pretendard 원본 정적 TTF (P1-1 결정). react-pdf가 임베드할 때 실제로 쓰인 글리프만
 * 서브셋하므로 PDF 크기는 작게 유지된다. Vercel 함수에 포함되도록 next.config.ts의
 * `outputFileTracingIncludes`에 이 폴더를 등록해 두었다.
 */
const FONT_DIR = path.join(process.cwd(), "src", "assets", "fonts");

const HANGUL = "\uAC00-\uD7A3\u3131-\u318E";
/** 한글 음절 단위로 자르되, 앞뒤에 붙은 기호·숫자는 이웃 음절에 붙인다 (예: "음절)" → "음", "절)") */
const HANGUL_SEGMENT = new RegExp(
  `[^${HANGUL}]*[${HANGUL}][^${HANGUL}]*|[^${HANGUL}]+`,
  "g"
);
const HAS_HANGUL = new RegExp(`[${HANGUL}]`);

let registered = false;

/**
 * PDF 폰트와 한글 줄바꿈 규칙을 등록합니다. 모듈 단위로 한 번만 실행됩니다.
 *
 * 한글 줄바꿈 (P1-1 스파이크 결과, react-pdf 4.9):
 * - 기본 동작은 한글을 줄바꿈하지 않아 띄어쓰기 없는 긴 단어가 셀 밖으로 넘친다.
 * - 음절을 문자열로 쪼개 반환하면 줄바꿈 위치에 하이픈("퍼블-")이 붙는다.
 * - `{ string, hyphen: null }` 조각으로 반환하면 하이픈 없이 음절 사이에서 줄바꿈된다.
 */
export function registerPdfFonts(): void {
  if (registered) return;

  Font.register({
    family: PDF_FONT_FAMILY,
    fonts: [
      { src: path.join(FONT_DIR, "Pretendard-Regular.ttf"), fontWeight: 400 },
      { src: path.join(FONT_DIR, "Pretendard-Bold.ttf"), fontWeight: 700 },
    ],
  });

  Font.registerHyphenationCallback((word, fallback) => {
    if (!HAS_HANGUL.test(word)) return fallback(word);
    return (word.match(HANGUL_SEGMENT) ?? [word]).map((part) => ({
      string: part,
      hyphen: null,
    }));
  });
  // 등록이 끝난 뒤에 표시해, 도중에 예외가 나면 다음 요청에서 다시 시도한다.
  registered = true;
}
