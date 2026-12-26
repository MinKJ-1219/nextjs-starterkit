# Development Guidelines — invoice-viewer

> AI 에이전트 전용 작업 규칙. 일반 개발 지식은 다루지 않는다. 요구사항의 단일 소스는
> `docs/PRD.md`, 진행 상태는 `ROADMAP.md`와 PRD §9 체크박스다.

## 1. 프로젝트 개요

- Notion DB(`견적서`, `견적 품목`)의 견적서를 공유 토큰 링크 `/q/[token]`로 공개하고
  `/q/[token]/pdf`로 PDF를 내려주는 **읽기 전용 뷰어**다.
- 스택: Next.js `^16.2.12`(App Router, Turbopack, `cacheComponents`) · TypeScript strict ·
  Tailwind CSS v4 · shadcn/ui(`base-nova`, Base UI 기반) · next-themes · zod v4 ·
  `@notionhq/client` · `@react-pdf/renderer` · Sentry.
- 진행 단계: **M0 완료**. 다음 작업은 M1(Notion 연동) → M2(웹) → M3(PDF) → M4(배포).
  **마일스톤 순서를 건너뛰지 말 것.**
- ROADMAP Phase 0 잔여: P0-4(실제 공급자 정보)만 **보류**. P0-5(Vitest)·P0-6(CI)는 2026-12-26 완료.
- 작업 단위는 ROADMAP의 Task ID(`P0-5`, `P1-3` 등)로 부른다. 커밋·PR·태스크 이름에 ID를 포함한다.

## 2. 디렉터리 배치 규칙

| 경로                      | 용도                                                 | 규칙                                                        |
| ------------------------- | ---------------------------------------------------- | ----------------------------------------------------------- |
| `src/app/layout.tsx`      | html/body + `Providers`                              | 헤더·푸터 추가 금지                                         |
| `src/app/(site)/`         | 헤더·푸터가 있는 일반 페이지                         | 랜딩 등 견적서 외 페이지만 둔다                             |
| `src/app/q/[token]/`      | 견적서 화면·`pdf/route.ts`                           | **반드시 `(site)` 밖**에 둔다                               |
| `src/app/providers.tsx`   | 전역 클라이언트 Provider                             | 현재 `ThemeProvider`만. 새 전역 컨텍스트가 필요할 때만 추가 |
| `src/components/ui/`      | shadcn 생성물                                        | 수동 대폭 수정 금지, `npx shadcn@latest add <name>`         |
| `src/components/layout/`  | 사이트 헤더·푸터                                     | —                                                           |
| `src/components/quote/`   | 견적서 웹 컴포넌트 (예정)                            | `pdf/` 하위에 react-pdf 컴포넌트                            |
| `src/lib/notion/`         | `client.ts`·`mappers.ts`·`quotes.ts` (예정)          | 모든 파일 `import "server-only"`로 시작                     |
| `src/lib/quote/`          | `schema.ts`·`calc.ts`·`status.ts`·`format.ts` (예정) | 웹·PDF 공용 순수 로직. Notion 의존 금지                     |
| `src/lib/env.ts`          | 서버 환경변수 zod 검증                               | `getServerEnv()` 지연 검증 유지                             |
| `src/lib/logger.ts`       | 로깅                                                 | 유일하게 `console`을 직접 쓰는 파일                         |
| `src/config/site.ts`      | `siteConfig` 단일 소스                               | 서비스명·설명·`issuer`                                      |
| `src/hooks/`              | 클라이언트 훅                                        | —                                                           |
| `src/assets/fonts/`       | Pretendard 원본 정적 TTF + `OFL.txt`                 | PDF용. 파일 수정(서브셋) 금지                               |
| `scripts/issue-tokens.ts` | 토큰 발급 (저장소 루트)                              | `tsx --conditions=react-server`로 실행, 로컬 전용           |
| `public/brand/logo.png`   | 공급자 로고                                          | 웹·PDF 같은 파일 사용                                       |

- PRD §6.7에 정의된 파일명을 그대로 사용한다. 임의로 다른 이름·위치를 만들지 말 것.

### 2.1 기타 고정 파일

| 경로                                                            | 규칙                                                                                            |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `src/app/error.tsx`·`not-found.tsx`                             | 헤더·푸터 없이 표시 (견적서 화면과 공용). `(site)` 안으로 옮기지 말 것                          |
| `src/app/global-error.tsx`                                      | `<html>`/`<body>` 직접 정의 + `globals.css` 별도 import 유지. ThemeProvider 추가 금지           |
| `src/components/theme-toggle.tsx`                               | 유일한 클라이언트 위젯. `useMounted()`로 hydration mismatch 회피                                |
| `src/instrumentation*.ts`, `src/sentry.{server,edge}.config.ts` | Sentry 초기화 전용. `Sentry.init`은 `sentry.*.config.ts`에만 둔다                               |
| `next.config.ts`                                                | 새 옵션은 `nextConfig` 객체 안에 추가. **`withSentryConfig` 래핑 제거 금지**                    |
| `.claude/agents/code-reviewer.md`                               | 리뷰 기준 컨벤션 목록. 컨벤션 변경 시 동기화 (§5)                                               |
| `.claude/commands/`                                             | `add-theme-token`(토큰 3블록 동기화), `commit`(한국어 커밋). 해당 작업 시 이 커맨드를 우선 사용 |
| `.mcp.json`                                                     | 사용자 로컬 MCP 설정. **커밋하지 말 것**                                                        |

## 3. 코드 표준

- 들여쓰기 2칸, 큰따옴표, 세미콜론, `trailingComma: "es5"`, `printWidth: 90` (`.prettierrc`).
- 주석·JSDoc·커밋 메시지·문서는 **한국어**, 식별자는 영어.
- **모든 export 함수·컴포넌트에 한 줄 JSDoc**을 단다.
- 변수/함수 camelCase, 컴포넌트 PascalCase, 파일명 kebab-case (`site-header.tsx`).
- `any` 금지. Notion 응답은 `unknown` 취급 후 zod로 좁힌다.
- import 별칭 `@/` 사용 (`@/components`, `@/lib`, `@/hooks`, `@/config`).
- 클래스 결합은 `@/lib/utils`의 `cn()` 사용.
- 기본은 Server Component. 상태·이벤트 핸들러가 있을 때만 `"use client"`.
  - 예: 다운로드 버튼은 `<a href download>`이므로 **`"use client"` 불필요**.
- shadcn(base-nova)은 Radix의 `asChild`가 아니라 **`render` prop**으로 요소를 바꾼다.
  - ✅ `<Button render={<Link href="/" />}>홈</Button>`
  - ❌ `<Button asChild><Link href="/">홈</Link></Button>`
- 반응형 필수: 375 / 768 / 1280px 기준. 768px(`md`) 미만은 품목 표 대신 카드 목록.

## 4. 도메인 구현 규칙

### 4.1 토큰·접근 제어

- 토큰 형식 `/^[A-Za-z0-9_-]{22}$/` 불일치 시 **Notion 호출 전에** `notFound()`.
- 토큰 생성은 `crypto.randomBytes(16).toString("base64url")`만 사용.
- 공개 상태는 `발송`, `승인`뿐. 그 외 상태·미존재 토큰은 **동일한 404 화면** (존재 여부 노출 금지).
- Notion 페이지 ID를 URL·HTML·PDF·클라이언트 에러 문구에 넣지 말 것.
- 로그에는 토큰 **앞 6자만** 남긴다 (`logger.info`).

### 4.2 금액·날짜

- 금액은 Notion Formula/Rollup(`공급가액`)을 쓰지 않고 `calcTotals()`로 **앱에서 계산**.
- 부가세 = 공급가액 × 10%, **원 미만 버림**. 예: 355,500 → 부가세 35,550, 합계 391,050.
- 웹과 PDF는 같은 `Quote` 타입, `calcTotals()`, `formatKrw()`, `formatDate()`를 공유한다.
- 날짜 표시·만료 판정은 **Asia/Seoul**, 유효기간 당일 23:59:59까지 유효.
- 품목은 `순서` 오름차순, 비어 있으면 생성 시각 순. 최대 100개 (페이지네이션 회피).

### 4.3 캐싱 (`cacheComponents: true`)

- Notion 조회 함수: `"use cache"` + `cacheLife("quote")` + `cacheTag(\`quote:${token}\`)`.
- **`"use cache"` 함수 안에서 `new Date()`·`Date.now()`·`Math.random()` 금지.** 캐시 함수는
  날짜 문자열만 반환하고, 만료 판정은 요청 시점 코드(page/route)에서 한다.
- 캐시 경계 밖 Server Component에서도 `new Date()` 직접 사용 금지 (프리렌더 실패).
  예: `site-footer.tsx`는 그래서 연도를 표시하지 않는다.
- `cacheLife` 프리셋 `minutes` 사용 금지 — 커스텀 `quote` 프로필만 사용.

### 4.4 라우트·응답

- 동적 라우트 `params`는 Promise: `PageProps<"/q/[token]">`, `RouteContext<"/q/[token]/pdf">`로
  타입 지정 후 `await params`.
- `/q/[token]/page.tsx`의 `generateStaticParams`(형식이 틀린 샘플 1개)를 지우지 말 것. 이것이 있어야
  `params`를 Suspense 밖에서 읽고 `notFound()`가 **실제 HTTP 404**를 낸다. 토큰·공개 판정은 Suspense
  밖, 만료 판정만 `<Suspense>` + `connection()` 안에서 한다.
- 만료 견적서: 웹은 만료 안내 화면(금액 숨김), PDF 라우트는 **HTTP 410**.
- PDF 응답 헤더: `Content-Type: application/pdf`,
  `Content-Disposition: attachment; filename="quote.pdf"; filename*=UTF-8''<인코딩된 한글명>`,
  `X-Robots-Tag: noindex`, `Cache-Control: private, no-store`.
- 파일명: `견적서_<견적번호>_<클라이언트명>.pdf`.
- `q/[token]/layout.tsx`에 robots `noindex, nofollow` 메타데이터를 둔다.
- 클라이언트 오류 문구에 Notion 원본 메시지·스택 포함 금지. 상세는 `logger.error`(→ Sentry).

### 4.5 PDF

- `@react-pdf/renderer`로 Route Handler에서 생성 (`serverExternalPackages` 설정 추가 불필요).
- 폰트: Pretendard **정적 원본 TTF** Regular·Bold만. 가변 폰트·WOFF2·직접 서브셋 금지 (react-pdf가 임베드 시 서브셋).
- `Font.registerHyphenationCallback`으로 한글 하이픈 삽입 방지.
- 표 머리글 `fixed`, 합계 블록 `wrap={false}`, 페이지 하단 `n / N`.
- PDF는 항상 라이트 색상 (`pdf-theme.ts`).

### 4.6 로깅·에러

- `console.*` 대신 `logger.debug/info/warn/error` (ESLint `no-console`).
- 클라이언트 에러 바운더리에서 `error.digest`가 있으면 `logger.error(..., { reportsToSentry: false })`.
- `logger` meta에 개인정보(이메일·전화 등) 넣지 말 것 — Sentry `extra`로 전송된다.

## 5. 다중 파일 동기화 규칙

| 변경 내용                  | 반드시 함께 수정할 파일                                                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 색상 토큰 추가/변경        | `src/app/globals.css`의 `@theme inline` + `:root` + `.dark` **세 블록 모두**, 라이트 값은 `src/components/quote/pdf/pdf-theme.ts`에도 반영 (`/add-theme-token` 커맨드 사용 권장) |
| 환경변수 추가              | `.env.example` + `src/lib/env.ts` 스키마 (+ PRD §6.8 표)                                                                                                                         |
| Notion 속성 이름·타입 변경 | `src/lib/notion/mappers.ts`의 속성 상수 + `src/lib/quote/schema.ts` + PRD §5                                                                                                     |
| 공급자 정보·서비스명       | `src/config/site.ts`만 수정 (헤더·푸터·metadata·PDF에 하드코딩 금지)                                                                                                             |
| shadcn 컴포넌트 추가       | CLI 설치 후 `CLAUDE.md`의 "현재 설치" 목록 갱신                                                                                                                                  |
| 마일스톤 작업 완료         | `docs/PRD.md` §9 체크박스 + `ROADMAP.md` Task 체크박스·§0 현재 상태 요약                                                                                                         |
| Open Question 결정         | `ROADMAP.md` §7 체크 + 결정 내용 기록, 해당하면 `docs/PRD.md` §13.3                                                                                                              |
| 새 npm 스크립트            | `package.json` + `CLAUDE.md` 명령어 블록 + `README.md` 명령어 표 (+ CI 워크플로가 있으면 단계 추가)                                                                              |
| 아키텍처·컨벤션 변경       | `CLAUDE.md` + `.claude/agents/code-reviewer.md` 컨벤션 목록 + 이 파일                                                                                                            |
| `/q/*` 보안 헤더           | `next.config.ts`의 `headers()`                                                                                                                                                   |

## 6. 작업 흐름

1. Next.js API를 쓰기 전 `node_modules/next/dist/docs/`의 해당 문서를 확인한다.
2. PRD 해당 절(FR-ID, §6.x)을 읽고 수용 기준을 확인한다.
3. 구현한다.
4. `npm run typecheck && npm run lint && npm run format:check && npm run test` 실행.
5. 기능 추가·로직 변경이면 `code-reviewer` 서브에이전트로 리뷰한다 (오타 수정은 생략 가능).
6. §5 동기화 표에 해당하는 파일을 갱신한다.

## 7. AI 의사결정 기준

- Next.js 16 API가 불확실 → 학습 기억이 아니라 `node_modules/next/dist/docs/`를 따른다.
- 요구사항이 모호 → `docs/PRD.md` → `ROADMAP.md` → `CLAUDE.md` 순으로 근거를 찾는다.
  PRD §13.3·ROADMAP §7 미해결 질문에 해당하면 PRD의 "현재 가정"을 따르고 사용자에게 알린다.
- 확정된 Open Question 결정 (2026-12-13):
  - Q3 공급자 정보 → **보류**. `siteConfig.issuer` placeholder 유지, 실제 값·로고를 임의로 만들지 말 것.
  - Q8 테스트 러너 → **Vitest 도입**. 대상은 `src/lib/quote/*` 순수 함수, 테스트 파일은 대상 옆 `*.test.ts`.
    `server-only`를 import하는 모듈은 테스트 대상에서 제외.
- 데이터 접근 방식 선택 → Server Component에서 `getQuoteByToken()` 직접 호출.
  클라이언트 fetch·TanStack Query·Server Action 도입 금지 (MVP는 쓰기 없음).
- 서버/클라이언트 렌더 결과가 다른 값 → `useEffect`+`setState` 대신 `useMounted()`.
- 새 UI 요소 → 기존 `src/components/ui/` 확인 → 없으면 shadcn CLI 추가 → 그래도 없을 때만 직접 작성.
- 오류 처리 → 토큰 불일치·비공개는 `notFound()`, 만료는 만료 화면/410,
  Notion 장애·zod 실패는 `logger.error` 후 throw(→ `error.tsx`).

## 8. 금지 사항

- ❌ `npm audit fix --force` 실행 (Next.js가 9.x로 다운그레이드됨)
- ❌ Notion 변수에 `NEXT_PUBLIC_` 접두사, `server-only` 없이 Notion 키 접근
- ❌ `tailwind.config.*` 생성 또는 JS/TS에 디자인 토큰 정의
- ❌ 공개 앱에 Notion **쓰기** 경로(Route Handler·Server Action) 추가 — 토큰 발급은 로컬 스크립트만
- ❌ Notion 파일 URL을 로고·이미지로 사용 (1시간 후 만료)
- ❌ `"use cache"` 안에서 현재 시각 읽기, 만료 판정
- ❌ TanStack Query·react-hook-form 재도입
- ❌ 견적서 라우트를 `(site)` 그룹 안에 두기
- ❌ 웹과 PDF에서 금액 계산·포맷 로직을 각각 따로 구현
- ❌ 404 화면에서 "토큰 없음"과 "비공개 상태"를 구분
- ❌ `console.log` 직접 사용 (`logger.ts` 내부 제외)
- ❌ `any` 타입
