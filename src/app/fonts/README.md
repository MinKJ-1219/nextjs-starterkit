# 웹 폰트 (Pretendard 서브셋)

`src/app/layout.tsx`의 `next/font/local`이 읽는 웹용 폰트입니다 (ROADMAP P2-7).

| 파일                              | 내용                                    |
| --------------------------------- | --------------------------------------- |
| `Pretendard-Regular.subset.woff2` | 400, KS X 1001 한글 2,350자 + 라틴·기호 |
| `Pretendard-Bold.subset.woff2`    | 700, 같은 범위                          |
| `OFL.txt`                         | SIL Open Font License 1.1               |

- PDF는 이 파일이 아니라 `src/assets/fonts/`의 **원본 TTF**를 씁니다 (PDF용 TTF는 서브셋 금지).
  PDF 함수 번들에 포함되는 폴더와 분리하려고 웹 폰트를 `src/app/fonts/`에 둡니다.
- 서브셋에 없는 음절(똠·뷁 등 KS X 1001 밖)은 `fallback`의 시스템 한글 폰트로 표시됩니다.

## 다시 만들기

[fonttools](https://github.com/fonttools/fonttools)와 `brotli`가 필요합니다.

```bash
pip install fonttools brotli
# 코드 포인트: ASCII·Latin-1, U+2010–206F, ₩(U+20A9), →, ™, U+3000–303F,
# 호환 자모 U+3131–318E, 전각 U+FF01–FF5E, EUC-KR(KS X 1001) 한글 2,350자
pyftsubset src/assets/fonts/Pretendard-Regular.ttf \
  --unicodes-file=unicodes.txt --flavor=woff2 \
  --layout-features='kern,liga,calt,tnum,case' \
  --output-file=src/app/fonts/Pretendard-Regular.subset.woff2
# Bold도 같은 방법으로 생성
```

`unicodes.txt`는 위 범위를 `U+XXXX,U+YYYY,…` 형식으로 나열한 파일입니다. KS X 1001 한글은
EUC-KR 바이트 `0xB0A1`–`0xC8FE`를 디코드해 얻습니다.
