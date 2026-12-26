# 견적서 웹 뷰어 (invoice-viewer)

Notion 데이터베이스에 견적서를 작성하면, 클라이언트는 공유받은 링크로 웹에서
견적서를 확인하고 한글 PDF로 내려받을 수 있는 서비스입니다.
요구사항과 설계는 [`docs/PRD.md`](docs/PRD.md), 진행 상황은 [`ROADMAP.md`](ROADMAP.md)를 참고하세요.

## 기술 스택

| 영역       | 사용 기술                                                              |
| ---------- | ---------------------------------------------------------------------- |
| 프레임워크 | Next.js 16 (App Router, Turbopack, `cacheComponents`)                  |
| 언어       | TypeScript (strict)                                                    |
| 스타일     | Tailwind CSS v4 (CSS-first) + shadcn/ui (`base-nova`) + Pretendard     |
| 데이터     | `@notionhq/client` (서버 전용) + zod 검증                              |
| PDF        | `@react-pdf/renderer` (서버 생성)                                      |
| 관측성     | Sentry + `src/lib/logger.ts`                                           |
| 품질       | ESLint(`eslint-config-next`) + Prettier(`prettier-plugin-tailwindcss`) |
| 테스트     | Vitest (`src/lib/quote/*` 순수 함수 단위 테스트)                       |

## 시작하기

```bash
npm install
cp .env.example .env.local   # Notion 키와 DB ID 입력 (아래 "Notion 준비" 참고)
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인할 수 있습니다. 견적서는
`/q/<공유 토큰>`, PDF는 `/q/<공유 토큰>/pdf`입니다.

## 스크립트

| 명령                   | 설명                                                  |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | 개발 서버 실행 (Turbopack)                            |
| `npm run build`        | 프로덕션 빌드                                         |
| `npm run start`        | 빌드 결과 실행                                        |
| `npm run lint`         | ESLint 검사                                           |
| `npm run typecheck`    | `tsc --noEmit`으로 타입만 검사                        |
| `npm run test`         | Vitest 단위 테스트 실행                               |
| `npm run format`       | Prettier로 전체 파일 포맷                             |
| `npm run format:check` | 포맷 여부만 검사 (CI용)                               |
| `npm run issue-tokens` | `발송` 견적서에 공유 토큰 발급 + URL 출력 (로컬 전용) |

커밋 전에는 `npm run typecheck && npm run lint && npm run format:check && npm run test`를
통과해야 합니다. GitHub에서는 PR과 `main` 푸시마다 같은 검사가 CI로 실행됩니다
(`.github/workflows/ci.yml`).

## Notion 준비

앱은 Notion의 **속성 이름을 그대로** 읽습니다. 이름이 다르면 견적서가 오류 화면으로
표시되니 아래 표와 똑같이 만드세요 (근거: PRD §5).

### 1. `견적서` DB

| 속성 이름  | 타입                 | 필수 | 비고                                             |
| ---------- | -------------------- | ---- | ------------------------------------------------ |
| 제목       | Title                | ✅   | 견적서 제목                                      |
| 견적번호   | Rich text            | ✅   | 예: `Q-2026-0042`. PDF 파일명에도 쓰임           |
| 클라이언트 | Rich text            | ✅   | 수신처                                           |
| 담당자     | Rich text            |      | 수신 담당자                                      |
| 발행일     | Date                 | ✅   | 날짜만                                           |
| 유효기간   | Date                 | ✅   | 이 날짜 23:59:59(한국 시간)까지 유효             |
| 상태       | Status               | ✅   | `작성중` / `발송` / `승인` / `만료` 네 값        |
| 공유 토큰  | Rich text            |      | `npm run issue-tokens`가 채움. 비우면 링크 회수  |
| 품목       | Relation → 견적 품목 | ✅   | 양방향 Relation                                  |
| 비고       | Rich text            |      | 웹·PDF 하단에 표시                               |
| 공급가액   | Rollup / Formula     |      | 작성자 참고용. 앱은 쓰지 않고 품목에서 직접 계산 |

### 2. `견적 품목` DB

| 속성 이름 | 타입              | 필수 | 비고                                    |
| --------- | ----------------- | ---- | --------------------------------------- |
| 품목명    | Title             | ✅   |                                         |
| 견적서    | Relation → 견적서 | ✅   | 위 `품목` Relation의 반대쪽             |
| 규격      | Rich text         |      |                                         |
| 수량      | Number            | ✅   | 0 이상 정수                             |
| 단가      | Number            | ✅   | 0 이상 정수, 부가세 별도 금액(원)       |
| 순서      | Number            |      | 오름차순 정렬. 비면 생성 순. 최대 100개 |

### 3. Integration과 환경변수

1. [notion.so/my-integrations](https://www.notion.so/my-integrations)에서 Internal Integration을
   만듭니다. 용도별로 **두 개**를 권장합니다.

   | 키                   | 권한                          | 어디에          |
   | -------------------- | ----------------------------- | --------------- |
   | 로컬용 (토큰 발급)   | 콘텐츠 읽기 + 콘텐츠 업데이트 | `.env.local`    |
   | 배포용 (견적서 열람) | 콘텐츠 읽기만                 | Vercel 환경변수 |

2. 두 DB 페이지에서 `···` → **연결(Connections)** → 만든 Integration을 추가합니다.
   다른 페이지에는 연결하지 마세요.
3. `.env.local`에 값을 넣습니다. DB ID는 DB URL의 32자리 hex입니다.

   | 변수                   | 설명                                                     |
   | ---------------------- | -------------------------------------------------------- |
   | `NOTION_API_KEY`       | Integration 토큰 (서버 전용, `NEXT_PUBLIC_` 붙이지 않음) |
   | `NOTION_QUOTES_DB_ID`  | `견적서` DB ID                                           |
   | `NOTION_ITEMS_DB_ID`   | `견적 품목` DB ID                                        |
   | `NEXT_PUBLIC_SITE_URL` | 공유 URL에 쓸 도메인 (끝에 `/` 없이)                     |
   | `LOG_LEVEL` (선택)     | `info`로 두면 프로덕션에서도 열람·다운로드 로그 출력     |

   `NEXT_PUBLIC_SITE_URL`은 토큰을 발급한 뒤 바꾸면 이미 보낸 링크의 도메인이 달라지니,
   실제 도메인이 정해진 뒤에 발급하세요.

## 공유 토큰 발급

```bash
npm run issue-tokens -- --dry-run   # 대상만 확인 (Notion에 쓰지 않음)
npm run issue-tokens                # 발급
```

- 대상: `상태 = 발송`이고 `공유 토큰`이 비어 있는 견적서. 이미 토큰이 있는 견적서는 건드리지 않습니다.
- 토큰은 `crypto.randomBytes(16)`의 base64url(22자)이며, 발급 후 각 견적서의 공유 URL을 출력합니다.
- 대상이 없으면 "발급 대상이 없습니다"를 출력하고 끝납니다.
- `.env.local`의 `NEXT_PUBLIC_SITE_URL`이 `localhost`면 클라이언트가 열 수 없는 URL이 나오므로 발급하지
  않고 멈춥니다. 로컬 테스트용으로는 `npm run issue-tokens -- --allow-localhost`.
- `.env.local`을 읽으므로 이 파일의 키에 "콘텐츠 업데이트" 권한이 있어야 합니다.
  배포된 앱에는 Notion에 쓰는 경로가 없습니다 (의도된 설계, PRD §6.6).

## 운영 가이드 (작성자)

| 흐름         | 할 일                                                                                         | 반영 시점              |
| ------------ | --------------------------------------------------------------------------------------------- | ---------------------- |
| A. 발송      | Notion에 견적서·품목 입력 → 상태 `발송` → `npm run issue-tokens` → 출력된 URL을 메신저로 전달 | 즉시                   |
| B. 열람      | 클라이언트가 링크를 열어 확인하고 `PDF 다운로드`                                              | —                      |
| C. 수정      | Notion에서 품목·금액 수정. 링크는 다시 보낼 필요 없음                                         | 다음 요청부터 최대 5분 |
| D. 링크 회수 | 상태를 `작성중`으로 되돌리거나 `공유 토큰`을 지움 → 기존 링크는 404                           | 최대 5분               |
| 재발급       | `공유 토큰`을 지우고 상태가 `발송`인지 확인 → `npm run issue-tokens`                          | 즉시 (새 URL)          |

- `승인` 상태면 화면 상단에 "승인됨" 배지가 붙습니다. 유효기간이 지나면 상태와 관계없이
  웹은 만료 안내 화면, PDF는 HTTP 410을 반환합니다 (상태를 `만료`로 바꿀 필요는 없음).
- 견적서 페이지를 복제하면 `공유 토큰`도 복사됩니다. 같은 토큰이 두 건이면 링크가 404가
  되므로, 복제한 견적서는 토큰을 지우고 다시 발급하세요.
- 공급자 정보(상호·사업자번호·입금 계좌·로고)는 `src/config/site.ts`의 `siteConfig.issuer`에서
  바꿉니다. **현재는 placeholder이므로 실제 클라이언트에게 보내기 전에 반드시 교체하세요.**

### 열람·다운로드 집계 (KPI)

열람과 PDF 다운로드는 서버 로그에 아래 이벤트로 남습니다. 토큰은 앞 6자만 기록합니다.

```
[INFO] quote.view { token: 'taHUy-', expired: false }
[INFO] quote.download { token: 'taHUy-', result: 'ok', items: 2, bytes: 21975, ms: 78 }
[INFO] quote.download { token: '05aaKk', result: 'expired' }
```

- 프로덕션은 기본으로 `warn` 이상만 출력하므로, Vercel 환경변수에 **`LOG_LEVEL=info`** 를 추가해야
  이 로그가 남습니다.
- Vercel 대시보드 → 프로젝트 → **Logs**에서 `quote.view`·`quote.download`로 검색해 셉니다.
  다운로드율 = `quote.download`(`result: 'ok'`) 수 ÷ `quote.view`(`expired: false`) 수.
- 메신저(카카오톡·슬랙 등)의 링크 미리보기 봇이 페이지를 열어도 `quote.view`로 기록되므로,
  다운로드율은 실제보다 약간 낮게 나옵니다.
- Vercel 로그는 플랜별 보관 기간이 짧으므로, 주기적으로 내보내 두거나 필요하면 Log Drain을
  연결하세요.
- 오류(`[ERROR]`)는 `NEXT_PUBLIC_SENTRY_DSN`이 설정돼 있으면 Sentry로도 전송됩니다.

## 디렉터리 구조

```
scripts/issue-tokens.ts  공유 토큰 발급 (로컬 전용)
src/
  app/
    layout.tsx           루트 레이아웃 (html/body, Providers, Pretendard)
    fonts/               웹용 Pretendard WOFF2 서브셋
    (site)/              헤더·푸터가 있는 일반 페이지 (랜딩)
    q/[token]/           견적서 상세(page.tsx)·PDF(pdf/route.ts)
    error.tsx · global-error.tsx · not-found.tsx
  assets/fonts/          PDF용 Pretendard 원본 TTF
  components/
    quote/               견적서 웹 컴포넌트, pdf/ 아래 react-pdf 문서
    layout/              site-header, site-footer
    ui/                  shadcn CLI로 생성된 컴포넌트
  config/site.ts         서비스명·공급자(issuer) 정보 단일 소스
  lib/
    notion/              Notion 클라이언트·속성 매핑·getQuoteByToken (server-only)
    quote/               스키마·금액 계산·만료 판정·포맷 (웹·PDF 공용, 테스트 포함)
    env.ts               서버 환경변수 zod 검증 (server-only)
    logger.ts            console 대신 쓰는 로거 (error → Sentry)
```

## 진행 상황

- [x] M0. 정리와 기반
- [x] M1. Notion 연동 (토큰 발급 스크립트 포함)
- [x] M2. 웹 화면 (승인 배지·비고·계좌·인쇄·웹 폰트 포함)
- [x] M3. PDF (한글 금액 표기 포함)
- [ ] M4. 마무리와 배포 — 1차 배포 완료. 실제 공급자 정보·기기 검증·시범 발송 남음

## 참고 사항

- `npm audit fix --force`는 Next.js를 9.x로 다운그레이드시키므로 실행하지 마세요.
- 디자인 토큰은 `src/app/globals.css`에서만 관리합니다 (`tailwind.config` 없음).
- Vercel 프로젝트는 GitHub `main`과 연결되어 있어 `main`에 푸시하면 프로덕션이 자동 배포됩니다.
