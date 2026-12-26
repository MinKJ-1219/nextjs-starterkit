# 🗺️ 견적서 웹 뷰어 (invoice-viewer) 개발 로드맵

> 최종 수정일: 2026-12-26 (2차 개발 진행, §4 각 Task의 결과 줄 참고) · 이전: 2026-12-20 1차 출시 범위 추가 ([§4.0](#40--1차-출시-mvp-slice--2026-12-20-결정)) · 기준 문서: [`docs/PRD.md`](docs/PRD.md) (v0.1 초안, 2026-11-15)
>
> 이 문서는 PRD §9 마일스톤(M0~M4)을 실행 가능한 Task 단위로 분해한 것이다.
> 요구사항·설계의 단일 소스는 여전히 PRD이며, PRD에 없는 내용을 이 문서에서 제안할 때는 `(제안)`으로 표시한다.
> Task ID(`P1-3` 등)는 커밋 메시지·이슈에서 참조한다. 예: `feat: 금액 계산 함수 구현 (P1-5)`

## 0. 현재 상태 요약 (2026-12-26 기준)

| 구분                        | 상태                                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| M0. 정리와 기반             | ✅ 완료 — 2차: Vitest(P0-5)·CI(P0-6) 완료. P0-4 실제 공급자 정보·로고만 보류                                                  |
| M1. Notion 연동             | ✅ 완료 — `issue-tokens`(P1-9, FR-09 실데이터 검증 통과)·README(P1-10)                                                        |
| M2. 웹 화면                 | 🟢 거의 완료 — Pretendard(P2-7)·승인/비고/인쇄(P2-8) 완료. 남은 것: 실제 기기 반응형·접근성 검증(P2-9)                        |
| M3. PDF                     | 🟢 거의 완료 — 한글 금액·비고·계좌(P3-4) 완료. 남은 것: 브라우저·인앱 다운로드 검증(P3-6)                                     |
| M4. 마무리와 배포           | 🟡 2차 진행 — 로깅(P4-1 코드·P4-2) 완료, 운영 문서 작성. 남은 것: Sentry DSN 확인, 성능 측정(P4-6), 2차 배포, 시범 발송(P4-7) |
| 테스트 러너 / CI            | ✅ Vitest(`npm run test`, 28개) + GitHub Actions(`.github/workflows/ci.yml`)                                                  |
| 출시 계획                   | 🚀 1차(MVP Slice, 21개) → 2차로 나눠 출시. 범위는 §4.0 참고                                                                   |
| `npm run issue-tokens` 명령 | ✅ `package.json` 등록 (`tsx --env-file=.env.local --conditions=react-server`)                                                |
| 로고 파일                   | ⬜ 없음 — 1차는 `siteConfig.issuer.logoPath = null`로 로고 영역 생략 (P0-4에서 파일 추가 후 경로 지정)                        |

## 1. 프로젝트 개요

- **목표**: 프리랜서·소규모 사업자가 **Notion에만 견적을 입력**하면, 클라이언트가 **로그인 없이 링크 하나로** 모바일·데스크톱에서 견적서를 열람하고 **한글이 깨지지 않는 PDF**를 내려받게 한다. 링크를 모르는 제3자는 접근할 수 없다 (PRD G-1~G-4).
- **핵심 사용자**:
  - 견적 작성자 "김프리" — 1인 웹 개발 프리랜서, 이 앱의 운영자. Notion·터미널 사용 가능
  - 견적 수신자 "박담당" — 비개발자 마케팅 담당자. 메신저 링크를 **모바일**에서 먼저 연다
- **성공 지표(KPI, 출시 후 4주)**:
  - Notion 입력 완료 후 **2분 이내** 링크 전달
  - 열람 대비 PDF 다운로드율 **50% 이상**
  - 서버 오류율 **1% 미만**
  - "파일이 안 열려요/한글이 깨져요" 문의 **0건**
  - 캐시 적중 시 모바일 LCP **2.5초 이하**
- **MVP 범위 요약**: PRD P0(FR-01~~FR-10) 전체 + 일정이 허락하면 P1(FR-11~~13). 토큰 기반 견적서 조회, 공개 상태·만료 처리, 금액 계산, 반응형 상세 화면, 서버 생성 한글 PDF, 로컬 토큰 발급 스크립트, Sentry 관측성, Vercel 배포.

## 2. 기술 아키텍처

### 2.1 기술 스택

모두 PRD §6.1과 기존 코드에서 확정된 스택이다. `(제안)` 표시만 이 로드맵에서 추가로 제안하는 항목이다.

| 영역          | 선택                                                                      | 선정 이유                                                                    |
| ------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Frontend      | Next.js 16 App Router (Server Component 중심), TypeScript strict          | 기존 코드베이스. 견적서 화면은 상호작용이 거의 없어 Server Component로 충분  |
| 스타일 / UI   | Tailwind CSS v4 (CSS-first, `globals.css` 토큰), shadcn/ui `base-nova`    | 기존 코드베이스. 토큰은 `globals.css` 한 곳에서 관리                         |
| Backend / API | Next.js Route Handler (`/q/[token]/pdf`), 로컬 `tsx` 스크립트             | 공개 앱에 Notion 쓰기 경로를 만들지 않기 위해 토큰 발급은 로컬 전용 (§8.5)   |
| Database      | Notion (`견적서` DB + `견적 품목` DB, Relation) via `@notionhq/client` v5 | 작성자가 이미 Notion을 사용. Number 타입 보장으로 금액 검증이 쉬움 (§8.1)    |
| 데이터 검증   | zod v4                                                                    | Notion 응답을 평평한 `Quote` 타입으로 변환 후 검증 (FR-07)                   |
| 캐싱          | `cacheComponents` + `'use cache'` + `cacheLife("quote")` + `cacheTag`     | Next.js 16 기본 모델, Post-MVP 웹훅 `revalidateTag` 확장이 쉬움 (§8.2)       |
| PDF           | `@react-pdf/renderer` (서버 생성) + Pretendard 정적 TTF                   | 버튼 한 번에 동일한 파일, 서버리스에서 가벼움 (§8.4)                         |
| 인증          | 없음 — 128비트 무작위 공유 토큰(22자 base64url)이 접근 권한 역할          | 로그인 없는 열람이 목표(G-2), 토큰 삭제로 회수 가능 (§8.3)                   |
| 관측성        | `src/lib/logger.ts` + Sentry (`@sentry/nextjs`)                           | 기존 코드베이스. `logger.error` → Sentry 자동 전송                           |
| 테스트        | (제안) Vitest — `lib/quote/*` 순수 함수 단위 테스트만                     | 금액·만료 경계는 회귀 위험이 커 자동 검증 가치가 높음. 현재 테스트 러너 없음 |
| CI            | (제안) GitHub Actions — `typecheck` + `lint` + `format:check` (+ `test`)  | PRD §4 코드 품질 기준을 PR마다 강제                                          |
| 배포 / 인프라 | Vercel (무료 플랜 가정, PRD §13.3-4)                                      | Next.js 16 기본 지원, 환경변수·Speed Insights 제공                           |

### 2.2 시스템 구조

```mermaid
flowchart LR
  subgraph Author["작성자 (로컬)"]
    NotionApp["Notion 앱<br/>견적서 DB / 견적 품목 DB"]
    Script["scripts/issue-tokens.ts<br/>npm run issue-tokens"]
  end

  subgraph Vercel["Vercel (Next.js 16)"]
    Page["/q/[token]<br/>Server Component"]
    Pdf["/q/[token]/pdf<br/>Route Handler"]
    Cache["getQuoteByToken()<br/>'use cache' · cacheLife('quote')"]
    Domain["lib/quote<br/>schema · calc · status · format"]
    Logger["logger → Sentry"]
  end

  NotionAPI[("Notion API")]
  Client["클라이언트 브라우저<br/>(모바일 / 카카오톡 인앱)"]

  NotionApp --> NotionAPI
  Script -- "토큰 쓰기 (로컬 전용)" --> NotionAPI
  Client -- "GET /q/{token}" --> Page
  Client -- "GET /q/{token}/pdf" --> Pdf
  Page --> Cache
  Pdf --> Cache
  Cache -- "읽기 전용 조회 2회" --> NotionAPI
  Page --> Domain
  Pdf --> Domain
  Page --> Logger
  Pdf --> Logger
```

- 상태·만료 판정은 **캐시 함수 밖, 요청 시점**에서 Asia/Seoul 기준으로 수행한다 (PRD §6.4).
- 웹(`QuoteView`)과 PDF(`QuotePdf`)는 마크업이 아니라 **데이터와 표시 규칙**(`Quote`, `calcTotals`, `formatKrw`, `formatDate`)을 공유한다.

### 2.3 디렉터리 구조 (PRD §6.7 + 현재 상태)

`✅` = 이미 존재, 나머지는 추가 예정.

```
invoice/
├── scripts/issue-tokens.ts            # P1-9  토큰 발급 (로컬 전용)
├── public/brand/logo.png              # P0-4  웹·PDF 공용 로고
└── src/
    ├── app/
    │   ├── layout.tsx                 # ✅ html/body + Providers (P2-7에서 Pretendard로 교체)
    │   ├── (site)/                    # ✅ 헤더·푸터 그룹 (랜딩)
    │   ├── q/[token]/
    │   │   ├── layout.tsx             # P2-1  최소 레이아웃 + robots noindex
    │   │   ├── page.tsx               # P2-2  견적서 상세
    │   │   ├── not-found.tsx          # P2-1  견적서 전용 404
    │   │   ├── loading.tsx            # P5-1  Skeleton (P2 우선순위)
    │   │   └── pdf/route.ts           # P3-5  PDF 응답
    │   └── error.tsx · global-error.tsx · not-found.tsx   # ✅
    ├── assets/fonts/                  # P1-1/P3-1  Pretendard 원본 정적 TTF
    ├── components/
    │   ├── ui/                        # ✅ badge, button, card, separator, skeleton, table …
    │   └── quote/
    │       ├── quote-view.tsx · quote-header.tsx · quote-issuer.tsx
    │       ├── quote-items-table.tsx · quote-items-list.tsx
    │       ├── quote-totals.tsx · quote-expired.tsx · download-button.tsx
    │       └── pdf/ quote-pdf.tsx · pdf-theme.ts · register-fonts.ts
    ├── config/site.ts                 # ✅ siteConfig.issuer (placeholder)
    └── lib/
        ├── env.ts                     # ✅ 서버 환경변수 zod 검증
        ├── logger.ts                  # ✅
        ├── notion/ client.ts · mappers.ts · quotes.ts
        └── quote/  schema.ts · calc.ts · status.ts · format.ts (+ *.test.ts, 제안)
```

## 3. 기능 우선순위 (MoSCoW)

PRD 우선순위 매핑: **P0 → Must**, **P1 → Should**, **P2 → Could**, **§1.3 비목표·§12 → Won't**.

| 기능                                       | 우선순위 | 관련 Phase | 비고                                                |
| ------------------------------------------ | -------- | ---------- | --------------------------------------------------- |
| FR-01 토큰 기반 견적서 조회                | Must     | 1, 2       | 토큰 형식 불일치 시 Notion 호출 없이 404            |
| FR-02 공개 상태 필터 (`발송`·`승인`)       | Must     | 1, 2       | 비공개 상태도 "없는 토큰"과 **같은** 404            |
| FR-03 금액 계산 (부가세 10%, 원 미만 버림) | Must     | 1          | 웹·PDF 공용 `calcTotals()`                          |
| FR-04 PDF 다운로드 (한글 폰트 임베드)      | Must     | 3          | 최대 리스크 영역 → Phase 1에서 스파이크 선행        |
| FR-05 만료 처리 (웹 안내 / PDF 410)        | Must     | 1, 2, 3    | Asia/Seoul, 유효기간 당일 23:59:59까지 유효         |
| FR-06 검색 노출 차단                       | Must     | 2, 3       | 헤더는 완료(`next.config.ts`), 메타 태그는 미완     |
| FR-07 데이터 검증 + Sentry                 | Must     | 1, 4       | 누락 필드명만 Sentry로, 클라이언트엔 일반 오류 화면 |
| FR-08 반응형 열람 (375px)                  | Must     | 2          | md 미만 카드 목록, 하단 고정 다운로드 바            |
| FR-09 공유 토큰 발급 스크립트              | Must     | 1          | 기존 토큰은 절대 변경하지 않음                      |
| FR-10 공급자 정보 표시                     | Must     | 2, 3       | `siteConfig.issuer` 단일 소스 (현재 placeholder)    |
| FR-11 인쇄 스타일 (print CSS)              | Should   | 2          | PDF 한글 품질 문제 시 대체 경로로 중요도 상승       |
| FR-12 승인 상태 배지                       | Should   | 2          |                                                     |
| FR-13 비고·계좌 정보                       | Should   | 2, 3       | 웹·PDF 모두                                         |
| 한글 금액 표기 `formatKrwInWords()`        | Should   | 3          | PRD §7.2에서 P1로 지정                              |
| FR-14 로딩 스켈레톤                        | Could    | 5          |                                                     |
| FR-15 다크 모드 열람 (웹만)                | Could    | 5          | PDF는 항상 라이트                                   |
| 랜딩 페이지 서비스 소개                    | Could    | 5          | MVP는 간단한 안내 문구만                            |
| 웹 작성·수정 관리자 화면, 로그인           | Won't    | -          | PRD §1.3 비목표                                     |
| 온라인 승인·서명, PIN, 웹훅 실시간 반영    | Won't    | -          | PRD §12 Post-MVP                                    |

## 4. 개발 단계

**전체 일정 요약 (1인 개발 기준, 버퍼 포함)**

| Phase                         | 대응 PRD 마일스톤     | 예상 기간 | 누적          |
| ----------------------------- | --------------------- | --------- | ------------- |
| Phase 0: 프로젝트 셋업        | M0 (+ 테스트·CI 제안) | 0.5~1일   | 0.5~1일       |
| Phase 1: Notion 연동·도메인   | M1 + PDF 스파이크     | 3~4일     | 3.5~5일       |
| Phase 2: 웹 화면              | M2                    | 3~4일     | 6.5~9일       |
| Phase 3: PDF                  | M3                    | 2.5~3.5일 | 9~12.5일      |
| Phase 4: 안정화 및 출시       | M4                    | 2~3일     | **11~15.5일** |
| Phase 5: 기능 확장 (Post-MVP) | P2 + §12              | 별도 산정 | -             |

> **MVP 출시까지: 약 11~~15 작업일 (2.5~~3주)**. PRD 목표(약 2주)보다 버퍼를 포함해 넓게 잡았다.

---

### 4.0 🚀 1차 출시 (MVP Slice) — 2026-12-20 결정

**목표**: PRD 범위는 그대로 두고, 출시를 **1차 / 2차로 나눈다**. 1차는 "Notion 입력 → `/q/[token]` 열람 → PDF 다운로드 → Vercel 배포"가 끝까지 한 번 동작하는 최소 경로(walking skeleton)다.
**마일스톤**: Vercel 프로덕션 URL에서 샘플 견적서 열람과 PDF 다운로드(Chrome)에 성공한다.
**표기**: 아래 각 Task에 `🚀 1차` 또는 `⏭ 2차` 배지를 붙였다. 2차 Task는 1차 마지막 Task(P4-5)가 끝난 뒤 착수한다.

| 구분    | 1차 (21개, 순서대로 실행)                                                      | 2차 (P4-5 이후)                                         |
| ------- | ------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Phase 0 | — (P0-1~P0-3b 완료)                                                            | P0-4 공급자 정보·로고(보류), P0-5 Vitest, P0-6 CI       |
| Phase 1 | P1-1 한글 PDF 스파이크 → P1-2 → P1-3 API 버전 → P1-4 ~ P1-8                    | P1-9 토큰 발급 스크립트, P1-10 문서화                   |
| Phase 2 | P2-1 ~ P2-6 (반응형 표/카드, 하단 고정 다운로드 바, 만료 화면 포함)            | P2-7 Pretendard 웹 폰트, P2-8 승인·비고·인쇄, P2-9 검증 |
| Phase 3 | P3-1 ~ P3-3, P3-5 (폰트 등록, PDF 레이아웃·페이지 나눔, Route Handler)         | P3-4 한글 금액 표기, P3-6 브라우저·인앱 검증            |
| Phase 4 | P4-3 보안 최소 점검, P4-4 `typecheck`·`lint`·`format:check`·`build`, P4-5 배포 | P4-1·P4-2 로깅, P4-6 성능 측정, P4-7 시범 발송          |

**1차에서 달라지는 점** (해당 Task 본문보다 이 표가 우선한다)

| Task       | 원래 계획                   | 1차 처리                                                                                      |
| ---------- | --------------------------- | --------------------------------------------------------------------------------------------- |
| P1-2       | 토큰은 P1-9 스크립트로 발급 | 샘플 견적서의 `공유 토큰` 속성에 22자 base64url 토큰을 **직접 입력**                          |
| P1-5, P1-6 | `npm run test`로 검증       | `tsx` 임시 스크립트로 수동 검증, 결과는 커밋 메시지에 기록 (자동 테스트는 P0-5에서)           |
| P2-3, P3-2 | P0-4(실제 정보·로고)가 선행 | 로고 파일이 없으면 로고 영역 생략, `issuer`는 placeholder로 진행                              |
| P4-4       | `test` 포함                 | `typecheck`·`lint`·`format:check`·`build` + code-reviewer 리뷰                                |
| P4-5       | 프리뷰 검증은 P3-6에서 먼저 | 프리뷰 배포로 열람·PDF(Chrome) 확인 후 프로덕션. `NEXT_PUBLIC_SITE_URL`은 `*.vercel.app` 허용 |

> ⚠️ 1차 배포본은 공급자 정보가 placeholder이므로 **실제 클라이언트에게 보내지 않는다**. 실제 발송(P4-7) 전에 P0-4를 반드시 끝낸다.
>
> 이 순서는 Shrimp 작업 목록(`shrimp_data/tasks.json`)의 의존성에도 반영되어 있다. 2차 Task는 모두 P4-5에 의존한다.

**1차 진행 기록 (2026-12-20)** — 계획과 달라졌거나 실행 중 확정한 사항

| Task        | 결정·발견                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 순서        | Shrimp 의존성은 한 줄로 이어져 있지만 P1-4~P1-6은 Notion과 무관하므로 P1-2·P1-3보다 먼저 진행                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| P1-1        | KS X 1001 서브셋은 범위 밖 음절(똠·뷁 등)이 빠져 레이아웃이 깨짐 → **원본 TTF 채택** (PDF에는 사용 글리프만 임베드, 30품목 28KB)                                                                                                                                                                                                                                                                                                                                                                                              |
| P1-2        | 샘플은 Notion API로 생성(정상·만료·작성중·품목 0개·품목 30개(승인)·발행일 누락 6건). DB 생성 직후 API로 만든 품목은 역방향 Relation이 비어 복구함                                                                                                                                                                                                                                                                                                                                                                             |
| P1-3        | `Notion-Version: 2025-09-03` 고정. DB ID → `databases.retrieve`로 data source ID를 얻고 프로세스당 1회 메모이즈 (환경변수 추가 없음). 페이지 Relation 속성은 25개에서 잘리므로 품목은 Relation 필터로 조회                                                                                                                                                                                                                                                                                                                    |
| P2-2        | `cacheComponents`에서 Suspense 안의 `notFound()`는 HTTP 200이 됨. `generateStaticParams`로 형식이 틀린 샘플 1개를 주고 접근 판정을 Suspense 밖에서 해 **실제 404** 확보, 만료 판정만 Suspense + `connection()` 안에서 수행                                                                                                                                                                                                                                                                                                    |
| P3-3        | react-pdf 4.9: Page에 `paddingBottom`이 있으면 절대 위치 `bottom`의 페이지 번호가 사라짐 → `top` 계산으로 배치. 제목 `letterSpacing`은 줄 겹침을 일으켜 제거                                                                                                                                                                                                                                                                                                                                                                  |
| P4-4        | code-reviewer 리뷰 반영: Notion `rich_text.equals`가 **대소문자를 구분하지 않음**을 실측 → 앱에서 토큰을 `===`로 재비교. 같은 토큰 다중 견적서는 404 + `logger.error`, 시간 포함 날짜는 서울 날짜로 변환                                                                                                                                                                                                                                                                                                                      |
| 알려진 이슈 | 공개 견적서 토큰의 대소문자 변형을 인스턴스에서 **처음** 요청하면 드물게 HTTP 200(화면은 404 문구 + noindex, 데이터 노출 없음)이 나오고 서버 로그에 React `resumable slots` 오류가 남음. 재현 4회 후 재현되지 않음 → 2차 P2-9에서 추적                                                                                                                                                                                                                                                                                        |
| P4-5        | Vercel CLI 수동 배포(`kjm-in/invoice_project`). 작업 폴더가 아닌 `git archive HEAD`로 꺼낸 커밋 내용만 업로드. 환경변수 4종 × Production·Preview 등록(`NOTION_API_KEY`는 사용자가 Secret으로 직접 입력). 프리뷰(`vercel curl`)·프로덕션(`https://invoiceproject-red.vercel.app`)에서 로컬 회귀와 동일 결과(웹 200/200/404/200/200/500, PDF 200/410/404/200/200/500, 대소문자 변형 404), PDF에 Pretendard 서브셋 임베드, 정적 JS에 키·DB ID 0건. 웹 warm 약 0.3s, PDF 약 1.35s(함수 리전 iad1 — 리전 조정은 2차 P4-6에서 검토) |
| 2차 리뷰    | (2026-12-26) code-reviewer 지적 반영: PDF 라우트의 Notion 밖 예외(환경변수 누락 등) 기록, `issue-tokens`의 localhost URL 발급 차단(`--allow-localhost`)·저장 직전 재확인, `LOG_LEVEL` 프로토타입 키 방어. **미해결**: 웹 경로에서 Notion 장애 1건이 Sentry 이벤트 2건(logger.error + onRequestError)이 됨, `quote.view`에 메신저 미리보기 봇 포함 (README에 명시)                                                                                                                                                             |
| 주의        | 프로젝트가 GitHub(`main`)와 연결되어 있어 `main`에 푸시하면 자동 배포가 이 버전을 덮어씀. `feat/release-1`을 `main`에 병합하기 전에는 `main`에 푸시하지 않는다                                                                                                                                                                                                                                                                                                                                                                |
| 기타        | `env.ts`의 `z.httpUrl()`이 `http://localhost:3000`을 거부하던 M0 버그 수정. 개발용 Integration(`API_Test`)은 다른 개인 페이지에도 접근 가능 → **P4-5 전에 두 DB에만 연결된 읽기 전용 Integration을 새로 발급** 필요                                                                                                                                                                                                                                                                                                           |

---

### Phase 0: 프로젝트 셋업 (예상 0.5~1일, 대부분 완료)

**목표**: 데모 코드를 걷어내고 견적서 뷰어 전용 기반을 갖춘다. 남은 것은 품질 자동화와 정적 자산이다.
**마일스톤**: `npm run build`가 경고 없이 통과하고, PR마다 품질 검사가 자동으로 돈다.

- [x] **[P0-1] 데모 코드 삭제 및 `siteConfig.nav` 정리** `난이도: S` `예상: 0.5일`
  - 설명: `components`·`form-demo`·`query-demo`·`api/hello`·`validations/contact.ts` 제거, TanStack Query·react-hook-form Provider 제거
  - 완료 조건: 빌드 통과, `providers.tsx`에 `ThemeProvider`만 남음
  - 의존성: 없음
- [x] **[P0-2] 헤더·푸터를 `(site)` 라우트 그룹으로 이동** `난이도: S` `예상: 0.5일`
  - 완료 조건: `/`는 기존과 동일, 루트 `layout.tsx`에는 html/body + Providers만 존재
  - 의존성: P0-1
- [x] **[P0-3] `next.config.ts`에 `cacheComponents: true`·`quote` 캐시 프로필, `/q/*` 보안 헤더 추가** `난이도: S` `예상: 0.5일`
  - 완료 조건: `stale/revalidate 60초, expire 5분` 프로필 정의, `/q/*`에 `Referrer-Policy: no-referrer`·`X-Robots-Tag: noindex, nofollow` 설정
  - 의존성: P0-1
- [x] **[P0-3a] 의존성 설치 (`@notionhq/client`, `@react-pdf/renderer`, `server-only`, `tsx`) 및 `shadcn add table`** `난이도: S` `예상: 0.5일`
  - 완료 조건: `package.json` 반영, `src/components/ui/table.tsx` 존재
  - 의존성: 없음
- [x] **[P0-3b] `siteConfig` 서비스명·`issuer` 구조 반영, `src/lib/env.ts`·`.env.example` 작성** `난이도: S` `예상: 0.5일`
  - 완료 조건: `getServerEnv()`가 누락 변수명을 담은 에러를 던짐 (값은 노출하지 않음)
  - 의존성: 없음
- [ ] **[P0-4] 실제 공급자 정보·로고 반영** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: `siteConfig.issuer`의 placeholder를 실제 사업자 정보로 교체하고 `public/brand/logo.png`(PNG, 배경 투명 권장) 추가
  - 완료 조건: `issuer`에 "상호명"·"000-00-00000" 같은 placeholder 문자열이 남아 있지 않고, `/brand/logo.png`가 200 응답
  - 의존성: 없음 (실제 정보는 Open Question Q3 확인 후. 막히면 Phase 4 전까지 미뤄도 됨)
- [x] **[P0-5] (제안) Vitest 도입 및 `npm run test` 스크립트 추가** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: `vitest`를 devDependency로 추가, `@/` 경로 별칭 설정. 대상은 `src/lib/quote/*` 순수 함수로 한정 (컴포넌트·E2E 테스트는 범위 외)
  - 완료 조건: 샘플 테스트 1개가 `npm run test`로 통과, `CLAUDE.md`·`README.md` 명령어 표에 `test` 추가
  - 의존성: 없음 (Open Question Q8에서 거부되면 P1-5·P1-6의 수동 검증으로 대체)
  - 결과 (2026-12-26): ✅ Vitest 4.1 도입(5.x는 `@types/node@22+` 요구로 보류). `calc`·`status`·`format` 테스트 28개 통과
- [x] **[P0-6] (제안) GitHub Actions CI 구성** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: PR·`main` push 시 `npm ci` → `typecheck` → `lint` → `format:check` → (`test`) 실행
  - 완료 조건: 의도적으로 포맷을 깨뜨린 PR에서 CI가 실패하고, 수정 후 통과
  - 의존성: P0-5 (선택)
  - 결과 (2026-12-26): ✅ `.github/workflows/ci.yml` — typecheck·lint·format:check·test·build (Node 22). 첫 GitHub 실행과 '포맷을 깨뜨린 PR 실패' 확인은 브랜치 푸시 후

---

### Phase 1: Notion 연동 및 도메인 로직 (예상 3~4일)

**목표**: 공유 토큰으로 Notion에서 검증된 `Quote` 객체를 가져오고, 금액·상태·만료를 정확하게 계산한다. 동시에 가장 불확실한 두 기술 요소(Notion API 버전, react-pdf 한글)를 **스파이크로 먼저 검증**한다.
**마일스톤**: 로컬에서 `npm run issue-tokens`로 발급한 토큰으로 `getQuoteByToken()`이 올바른 `Quote`를 반환하고, 금액·만료 경계 테스트가 모두 통과한다.

- [x] **[P1-1] 스파이크: react-pdf 한글 렌더링 PoC** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: PRD는 M3 첫날로 잡았지만, 실패 시 설계(print CSS 비중 확대)가 바뀌므로 **앞당긴다** (제안). Pretendard 정적 TTF Regular·Bold를 `src/assets/fonts/`에 저장하고, 임시 스크립트로 긴 한글 품목명 30행 PDF를 생성
  - 결과 (2026-12-20): ✅ 성공. KS X 1001 서브셋은 범위 밖 음절(똠·뷁 등)이 누락되며 레이아웃이 깨져 **원본 TTF 채택** (PDF 임베드 시 자동 서브셋, 30품목 약 24KB·약 0.2초). 기본 하이픈 처리는 띄어쓰기 없는 긴 한글 단어가 셀 밖으로 넘치고, 음절 분리만 하면 `퍼블-`처럼 하이픈이 붙으므로 한글 음절을 `{ string, hyphen: null }` 조각으로 반환하는 콜백 채택
  - 완료 조건: ① 생성된 PDF에서 한글이 깨지지 않고 ② 긴 품목명이 셀 안에서 단어 중간 하이픈 없이 줄바꿈되며 ③ 파일 크기 1MB 이하. 결과(성공/실패, 사용한 `registerHyphenationCallback` 방식)를 PR 설명에 기록
  - 의존성: 없음
- [x] **[P1-2] Notion DB 생성 및 샘플 데이터 입력** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: PRD §5 속성 이름·타입 그대로 `견적서`·`견적 품목` DB 생성, 양방향 Relation, 견적서 페이지에 품목 DB Linked view 추가. Integration 생성(읽기 + 콘텐츠 업데이트 권한) 후 두 DB에만 연결
  - 완료 조건: 샘플 견적서 5건 존재 — 정상(`발송`, 품목 2개 FR-03 예시값) · 만료(유효기간 과거) · `작성중` · 품목 0개 · 품목 30개(긴 품목명 포함). `.env.local`에 키·DB ID 입력 완료
  - 의존성: 없음
- [x] **[P1-3] 스파이크: Notion API 버전 및 data source 조회 방식 확정** `🚀 1차` `난이도: M` `예상: 0.5일`
  - 설명: `@notionhq/client` v5는 2025-09 API 버전부터 DB 조회가 **data source 기반**이다. DB ID로 data source ID를 얻는 방식(조회 vs 환경변수 추가)과 Rich text·Status·Relation·Date 필터 문법을 실제 호출로 확인
  - 완료 조건: `공유 토큰 = X` 필터로 견적서 1건, `견적서 Relation = pageId` 필터로 품목 목록을 가져오는 최소 코드가 동작하고, 사용할 API 버전·SDK 버전을 `client.ts` 주석에 고정. 환경변수 추가가 필요하면 `env.ts`·`.env.example` 갱신
  - 의존성: P1-2
- [x] **[P1-4] `lib/quote/schema.ts` — zod 스키마와 `Quote` 타입** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: PRD §5.3 스키마 구현. 품목 최대 100개 제한(`z.array(...).max(100)`, 제안) 포함
  - 완료 조건: 필수 필드(`issuedAt` 등) 누락 객체에 대해 `safeParse`가 실패하고 `issues[].path`에 필드명이 담김. `any` 없이 `npm run typecheck` 통과
  - 의존성: 없음
- [x] **[P1-5] `lib/quote/calc.ts` — `calcTotals()`** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: 품목 금액 = 수량 × 단가, 공급가액 = 합, 부가세 = `Math.floor(공급가액 × 0.1)`, 합계 = 공급가액 + 부가세. 정수 연산으로 부동소수점 오차 방지 (예: `Math.floor(supply / 10)`)
  - 완료 조건: (3 × 100,000) + (1 × 55,500) → 공급가액 355,500 / 부가세 35,550 / 합계 391,050, 품목 0개 → 전부 0. 단위 테스트(P0-5) 또는 수동 검증 기록
  - 의존성: P1-4
- [x] **[P1-6] `lib/quote/status.ts` · `format.ts` — 공개·만료 판정과 포맷터** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: `isPublic(status)`(`발송`·`승인`만 true), `isExpired(validUntil, now)`(Asia/Seoul, 유효기간 당일 23:59:59까지 유효), `daysUntil()`(D-n 표시용), `formatKrw()`(`Intl.NumberFormat("ko-KR")` + "원"), `formatDate()`. `now`는 인자로 주입해 테스트 가능하게 한다
  - 완료 조건: 유효기간 `2026-11-10`에 대해 KST `2026-11-10T23:59:59` → 유효, `2026-11-11T00:00:00` → 만료. 서버 TZ가 UTC여도 같은 결과
  - 의존성: P1-4
- [x] **[P1-7] `lib/notion/client.ts` · `mappers.ts`** `🚀 1차` `난이도: M` `예상: 1일`
  - 설명: `import "server-only"` + Notion Client 싱글턴. Notion 속성 이름 상수를 `mappers.ts` 한 곳에 모으고, 속성 → 평평한 객체 변환(Rich text 병합, Date `start`만 사용, `순서` 비면 생성 시각 순)
  - 완료 조건: P1-2 샘플 5건의 원본 응답을 변환하면 모두 `quoteSchema.safeParse` 성공. 클라이언트 컴포넌트에서 import 시 빌드 에러 발생(server-only 확인)
  - 의존성: P1-3, P1-4
- [x] **[P1-8] `lib/notion/quotes.ts` — `getQuoteByToken()`** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: `'use cache'` + `cacheLife("quote")` + `cacheTag(\`quote:${token}\`)`. 견적서 조회 → 품목 조회 → 변환 → 검증. 없으면 `null`(캐시됨), 검증 실패 시 `logger.error`에 누락 필드명 기록 후 에러를 던짐(오류 화면용). 캐시 함수 안에서 현재 시각을 읽지 않는다
  - 완료 조건: 유효 토큰 → `Quote`, 없는 토큰 → `null`, 같은 토큰 2회 호출 시 두 번째는 Notion 호출 없음(로그로 확인), 반환값에 Notion 페이지 ID가 포함되지 않음
  - 의존성: P1-7
- [x] **[P1-9] `scripts/issue-tokens.ts` 및 `npm run issue-tokens`** `⏭ 2차` `난이도: M` `예상: 0.5~1일`
  - 설명: `상태 = 발송` AND `공유 토큰 비어 있음` 조회 → `crypto.randomBytes(16).toString("base64url")` 저장 → `${NEXT_PUBLIC_SITE_URL}/q/<token>` 출력. `tsx`로 실행, `.env.local` 로딩 방식 확정(Node `--env-file` 등). 출력은 `logger` 대신 스크립트 전용 출력 허용 여부를 ESLint 규칙과 맞춘다
  - 완료 조건: FR-09 수용 기준 — 토큰 없는 `발송` 2건 + 토큰 있는 1건에서 실행 시 2건에만 22자 토큰 저장, URL 2개 출력, 기존 토큰 불변. 재실행 시 대상 0건 안내
  - 의존성: P1-3, P1-7
  - 결과 (2026-12-26): ✅ `--dry-run`, 페이지네이션, 기존 토큰 이중 확인·저장 후 재조회. `--conditions=react-server`로 앱의 server-only 모듈 재사용. 샘플 6건 모두 토큰이 있어 대상 0건 안내까지 확인, FR-09 실데이터 검증 통과 — 임시 `발송` 견적서 2건(토큰 없음)에만 22자 토큰 저장·URL 2개 출력, 기존 6건 토큰 불변, 새 링크 웹·PDF 200, 재실행 시 대상 0건 안내. 임시 견적서는 검증 후 삭제
- [x] **[P1-10] Phase 1 문서화** `⏭ 2차` `난이도: S` `예상: 0.5일 미만`
  - 설명: `README.md`에 Notion DB 구성 절차·Integration 권한·`issue-tokens` 사용법 추가, 진행 상황 체크
  - 완료 조건: 새 개발자가 README만 보고 샘플 DB를 만들어 토큰을 발급할 수 있음
  - 의존성: P1-9
  - 결과 (2026-12-26): ✅ README에 Notion DB 속성 표·Integration 권한 분리(로컬 쓰기 / 배포 읽기 전용)·`issue-tokens` 사용법 추가

---

### Phase 2: 웹 화면 (예상 3~4일)

**목표**: 클라이언트가 링크를 열면 모바일·데스크톱에서 견적서를 정확히 확인할 수 있다. 비공개·없는 토큰·만료·오류가 모두 의도한 화면으로 처리된다.
**마일스톤**: FR-01·02·05·06·08·10 수용 기준을 375 / 768 / 1280px에서 모두 충족.

- [x] **[P2-1] `/q/[token]` 레이아웃 · not-found** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: 최소 레이아웃(사이트 헤더·푸터 없음) + `metadata.robots = { index: false, follow: false }`. `not-found.tsx` 문구 "견적서를 찾을 수 없습니다. 링크를 다시 확인해 주세요."
  - 완료 조건: 페이지 HTML에 `<meta name="robots" content="noindex, nofollow">` 존재, 응답 헤더에 `X-Robots-Tag`·`Referrer-Policy` 존재
  - 의존성: 없음
- [x] **[P2-2] `/q/[token]/page.tsx` — 조회·분기 로직** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: `PageProps<'/q/[token]'>`로 `await params`. 토큰 정규식 `/^[A-Za-z0-9_-]{22}$/` 불일치 → 즉시 `notFound()`. `getQuoteByToken` → `null` 또는 `!isPublic` → `notFound()`, `isExpired` → `QuoteExpired`, 그 외 → `QuoteView`. 만료 판정은 요청 시점(`cacheComponents` 하에서 동적 경계 처리 — `node_modules/next/dist/docs/` 확인 필수)
  - 완료 조건: 없는 토큰·`작성중` 토큰·형식이 틀린 토큰 모두 **동일한** 404 HTML과 HTTP 404. 형식이 틀린 토큰은 Notion 호출 0회. `npm run build` 시 프리렌더 에러 없음
  - 의존성: P1-6, P1-8, P2-1
- [x] **[P2-3] `quote-header` · `quote-issuer` · `quote-totals` 컴포넌트** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: 로고·"견적서"·견적번호, 수신(클라이언트·담당자)/공급자(`siteConfig.issuer`), 발행일·유효기간(남은 일수 ≤ 7이면 `D-n` outline 배지), 합계 요약 카드(품목 표보다 위), 금액 상세(공급가액·부가세·합계). 숫자 우측 정렬·`tabular-nums`
  - 완료 조건: FR-01 표시 항목 전부 노출, FR-03 예시 금액이 "391,050원"으로 표시, FR-10 공급자 정보 표시
  - 의존성: P1-5, P1-6, P2-2
- [x] **[P2-4] `quote-items-table` (md 이상) · `quote-items-list` (md 미만)** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: 표는 shadcn `Table` + `<th scope="col">`, 번호·품목명·규격·수량·단가·금액. 모바일은 품목별 `Card`. 품목 0개 시 "등록된 품목이 없습니다"
  - 완료 조건: 375px에서 가로 스크롤 없음(긴 품목명·큰 금액 포함), 768px 이상에서 표 표시, 품목 0개 문구 표시
  - 의존성: P2-3
- [x] **[P2-5] `download-button` — 데스크톱 상단 / 모바일 하단 고정 바** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: `Button`의 `render`로 `<a href="/q/<token>/pdf" download>` 렌더링 (`"use client"` 불필요). 모바일 하단 고정 바는 본문을 가리지 않도록 하단 여백 확보
  - 완료 조건: 375×667에서 첫 화면 하단에 다운로드 버튼이 보이고, 마지막 품목이 버튼에 가려지지 않음
  - 의존성: P2-3
- [x] **[P2-6] `quote-expired` 만료 화면 및 오류 화면 문구 통일** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: "유효기간이 지난 견적서입니다", 견적번호·유효기간만 표시(금액 숨김), 작성자 연락처 + `mailto:` 재발행 요청 버튼. 루트 `error.tsx` 문구를 "잠시 후 다시 시도해 주세요"로 통일, Notion 원본 메시지 비노출
  - 완료 조건: FR-05 웹 수용 기준 충족(금액 텍스트 0건), 발행일 누락 샘플에서 일반 오류 화면 표시 + 화면에 필드명·스택 미노출
  - 의존성: P2-2
- [x] **[P2-7] Pretendard 웹 폰트 적용** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: Pretendard를 `next/font/local`로 등록해 (원본 TTF는 굵기당 약 2.7MB이므로 웹용은 WOFF2 서브셋 별도 준비) Geist(latin 전용)를 대체하거나 병행. `globals.css`의 `--font-sans` 토큰 갱신
  - 완료 조건: 견적서 화면의 한글이 Pretendard로 렌더링(DevTools Computed font 확인), LCP 회귀 없음
  - 의존성: P1-1
  - 결과 (2026-12-26): ✅ 원본 TTF에서 KS X 1001 2,350자 WOFF2 서브셋(굵기당 약 175KB, `src/app/fonts/`) 생성 → `next/font/local`, `Link` 헤더 프리로드 확인. 서브셋 밖 음절은 시스템 한글 폰트로 대체. LCP 측정은 P4-6에서
- [x] **[P2-8] (Should) FR-12 승인 배지 · FR-13 비고·계좌 · FR-11 인쇄 스타일** `⏭ 2차` `난이도: M` `예상: 0.5~1일`
  - 설명: `승인` 상태 시 상단 "승인됨" 배지, 하단 비고·입금 계좌 카드, `print:hidden`으로 버튼·하단 바 숨기고 A4 기준 print CSS
  - 완료 조건: 승인 샘플에서 배지 표시(색상 외 텍스트로도 구분), 비고 없는 견적서는 비고 영역 미표시, Chrome 인쇄 미리보기에서 버튼이 보이지 않고 A4 폭에 맞음
  - 의존성: P2-3
  - 결과 (2026-12-26): ✅ 승인 배지(아이콘+텍스트), `QuoteRemarks` 카드, `print:hidden`·인쇄 시 표 고정·@page A4. 다크 모드를 `@media screen` 전용으로 바꿔 다크에서 인쇄해도 라이트 출력 (헤드리스 Chrome 인쇄로 확인)
- [ ] **[P2-9] 반응형·접근성 검증** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: 375 / 768 / 1280px 수동 검증, Lighthouse 접근성 검사, 본문 명도 대비 4.5:1 확인
  - 완료 조건: 3개 폭 스크린샷을 PR에 첨부, Lighthouse 접근성 점수 90 이상(제안), FR-08 수용 기준 충족
  - 의존성: P2-3 ~ P2-6

---

### Phase 3: PDF (예상 2.5~3.5일)

**목표**: 버튼 한 번으로 웹과 같은 데이터·금액의 한글 PDF를 받는다.
**마일스톤**: 품목 1개·30개·긴 품목명 샘플로 FR-04 충족, 만료 시 410, Chrome·iOS Safari·카카오톡 인앱에서 다운로드 확인.

- [x] **[P3-1] `register-fonts.ts` · `pdf-theme.ts`** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: P1-1 결과를 정식 모듈로 이전. `Font.register`(Regular·Bold), `Font.registerHyphenationCallback`. `globals.css` 라이트 모드 토큰 값을 PDF 상수로 옮기고, "토큰 변경 시 함께 수정" 주석을 파일 상단에 명시
  - 완료 조건: 폰트 등록이 모듈 1회만 실행(중복 등록 없음), Vercel 빌드 산출물에 폰트 파일 포함 확인 방식(`outputFileTracingIncludes` 필요 여부) 결정
  - 의존성: P1-1
- [x] **[P3-2] `QuotePdf` — 헤더·수신/공급자·일자·합계 요약** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: PRD §7.2 레이아웃. A4 세로, 여백 20mm, 본문 9pt, 로고(`public/brand/logo.png`)
  - 완료 조건: 웹과 같은 `calcTotals`·`formatKrw`·`formatDate` 사용, FR-10 공급자 정보가 웹과 동일
  - 의존성: P3-1, P0-4(로고)
- [x] **[P3-3] `QuotePdf` — 품목 표 페이지 나눔·페이지 번호** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: 표 머리글 `fixed`로 매 페이지 반복, 합계 블록 `wrap={false}`로 마지막 페이지에만, 하단 `n / N`
  - 완료 조건: 품목 30개 샘플에서 여러 페이지로 나뉘고 각 페이지에 머리글 반복, 합계는 마지막 페이지에만, 긴 품목명이 셀 안에서 줄바꿈
  - 의존성: P3-2
- [x] **[P3-4] (Should) 한글 금액 표기 · 비고·계좌 (PDF)** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: `formatKrwInWords()` — "일금 삼십구만천오십원정"(`lib/quote/format.ts`), PDF 하단 비고·입금 계좌
  - 완료 조건: 391,050 → "일금 삼십구만천오십원정", 0원·1억 이상 경계 값 테스트 통과
  - 의존성: P3-2
  - 결과 (2026-12-26): ✅ `formatKrwInWords()` (만·억·조 앞 '일' 유지, 십·백·천 앞 생략), PDF 합계 줄 `일금 …원정 (₩…)`, 비고·입금 계좌·승인 표시. 경계 테스트 7개
- [x] **[P3-5] `/q/[token]/pdf/route.ts` — Route Handler** `🚀 1차` `난이도: M` `예상: 0.5~1일`
  - 설명: `RouteContext<'/q/[token]/pdf'>`, 페이지와 같은 토큰 검사·`getQuoteByToken`·공개 판정. 만료 → 410(PDF 미생성), 미공개·없음 → 404. `renderToBuffer` 후 헤더: `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="quote.pdf"; filename*=UTF-8''<견적서_<견적번호>_<클라이언트명>.pdf 인코딩>`, `X-Robots-Tag: noindex`, `Cache-Control: private, no-store`. 파일명 금지 문자 치환
  - 완료 조건: FR-04·FR-05(PDF)·FR-06 수용 기준을 `curl -I`로 확인, 품목 30개 서버 처리 3초 이하·파일 1MB 이하(로그로 측정)
  - 의존성: P3-3, P2-2
- [ ] **[P3-6] 브라우저·인앱 다운로드 검증** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: Chrome(데스크톱·Android), Edge, Firefox, Safari, iOS Safari, 카카오톡 인앱(iOS·Android)에서 다운로드·파일명·한글 확인. 배포 프리뷰 URL 필요
  - 완료 조건: 브라우저별 결과 표를 PR에 기록. 카카오톡 인앱 실패 시 "외부 브라우저로 열기" 안내 필요 여부 결정 (Open Question Q7)
  - 의존성: P3-5, P4-5(프리뷰 배포)

---

### Phase 4: 안정화 및 출시 (예상 2~3일)

**목표**: 운영 중 문제를 Sentry·로그로 파악할 수 있고, 실제 클라이언트에게 안전하게 링크를 보낼 수 있다.
**마일스톤**: Vercel 프로덕션 배포 후 실제 클라이언트 1명에게 시범 발송 완료.

- [ ] **[P4-1] 오류 경로 `logger.error` 연결 및 Sentry 확인** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: Notion 장애·검증 실패·PDF 렌더 실패 경로에 `logger.error`. 토큰 전체·Notion 페이지 ID는 기록하지 않음
  - 완료 조건: 발행일 누락 샘플 접속 시 Sentry에 누락 필드명이 담긴 이벤트 1건 생성 (FR-07)
  - 의존성: P2-6, P3-5
  - 결과 (2026-12-26): 🟡 코드 완료 — Notion 장애(단계·코드·상태만 기록, 원본 메시지 미포함), PDF 생성 실패 → 500 텍스트. **Sentry 이벤트 확인은 `NEXT_PUBLIC_SENTRY_DSN` 설정 후** (현재 미설정)
- [x] **[P4-2] 열람·다운로드 `logger.info` 기록** `⏭ 2차` `난이도: S` `예상: 0.5일 미만`
  - 설명: 견적서 열람·PDF 다운로드 시 토큰 앞 6자만 기록. 프로덕션은 `warn` 이상만 출력하므로 KPI(다운로드율) 집계 경로를 확정해야 함 (Open Question Q9)
  - 완료 조건: 로그에 토큰 전체가 남지 않음, 집계 방법이 README에 문서화
  - 의존성: P2-2, P3-5
  - 결과 (2026-12-26): ✅ `quote.view`·`quote.download(ok/expired)` info 로그(토큰 앞 6자), `LOG_LEVEL` 환경변수. 집계 방법은 README '열람·다운로드 집계' (Q9 결정). 프로덕션 반영에는 Vercel에 `LOG_LEVEL=info` 추가 필요
- [x] **[P4-3] 보안 점검** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: 클라이언트 번들에 `NOTION_` 문자열 미포함 확인, HTML·PDF에 Notion 페이지 ID 미노출, 오류 화면에 원본 메시지 미노출, `/q/*` 헤더 확인
  - 완료 조건: `.next/static` 검색 결과 `NOTION_API_KEY`·DB ID 0건, PRD §4 보안 항목 체크리스트 전부 통과
  - 의존성: P2-2, P3-5
- [x] **[P4-4] 품질 게이트 통과 및 코드 리뷰** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: `npm run typecheck && npm run lint && npm run format:check` (+ `npm run test`), `code-reviewer` 서브에이전트 리뷰 반영
  - 완료 조건: 모든 명령 통과, 리뷰 지적 사항 중 정확성·보안 항목 0건 잔존
  - 의존성: Phase 1~3 완료
- [x] **[P4-5] Vercel 배포 및 환경변수 등록** `🚀 1차` `난이도: S` `예상: 0.5일`
  - 설명: 프리뷰·프로덕션 환경변수(`NOTION_*`, `NEXT_PUBLIC_SITE_URL`, Sentry) 등록, 도메인 연결, PDF 함수 실행 시간·번들 크기 확인
  - 완료 조건: 프로덕션 URL에서 샘플 견적서 열람·PDF 다운로드 성공, `NEXT_PUBLIC_SITE_URL`이 실제 도메인
  - 의존성: P4-4 (프리뷰 배포는 Phase 3 중에 먼저 해도 됨)
- [ ] **[P4-6] 성능 측정** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: 모바일 4G 기준 Lighthouse, Vercel Speed Insights 활성화(제안)
  - 완료 조건: 캐시 적중 시 LCP ≤ 2.5초, 캐시 미적중 TTFB ≤ 2초, PDF 30품목 ≤ 3초 측정값 기록
  - 의존성: P4-5
- [ ] **[P4-7] 운영 문서화 및 시범 발송** `⏭ 2차` `난이도: S` `예상: 0.5일`
  - 설명: README에 작성자 운영 가이드(흐름 A~D: 작성 → 발송 → 수정 반영 최대 5분 → 링크 회수) 추가. 실제 클라이언트 1명에게 발송 후 피드백 수집
  - 완료 조건: 흐름 A를 Notion 입력 완료 후 2분 이내에 수행, 흐름 D(토큰 삭제)로 5분 이내 404 확인, 시범 클라이언트 피드백 기록
  - 의존성: P4-5
  - 결과 (2026-12-26): 🟡 운영 가이드(흐름 A~D·재발급)는 README에 작성. 시범 발송은 P0-4(실제 공급자 정보) 이후

---

### Phase 5: 기능 확장 (Post-MVP, 별도 산정)

**목표**: MVP 운영 지표를 보고 필요한 것부터 추가한다. 아래는 후보이며 착수 전 별도 PRD/설계가 필요하다.

- [ ] **[P5-1] (Could) FR-14 로딩 스켈레톤** `난이도: S` `예상: 0.5일`
  - 완료 조건: 캐시 미적중 시 `loading.tsx`의 Skeleton이 표시되고 레이아웃 이동(CLS) 0.1 이하
  - 의존성: Phase 2
- [ ] **[P5-2] (Could) FR-15 다크 모드 열람** `난이도: S` `예상: 0.5일`
  - 완료 조건: 다크 모드에서 명도 대비 4.5:1 유지, PDF는 항상 라이트
  - 의존성: Phase 2
- [ ] **[P5-3] (Could) 랜딩 페이지 서비스 소개** `난이도: S` `예상: 0.5~1일`
  - 의존성: 없음
- [ ] **[P5-4] (Post-MVP 후보) Notion 웹훅 → `revalidateTag` 실시간 반영** `난이도: L` `예상: 2~3일`
  - 의존성: 운영 중 "수정 반영 5분" 불만이 확인될 때
- [ ] **[P5-5] (Post-MVP 후보) `'use cache: remote'` 공유 캐시** `난이도: M` `예상: 1~2일`
  - 의존성: Notion rate limit 경고 또는 TTFB 지표 악화 시
- [ ] **[P5-6] (Post-MVP 후보) 온라인 승인·PIN 보호·열람 알림** `난이도: L` `예상: 각 2~5일`
  - 의존성: 별도 PRD

## 5. 의존성 그래프

```mermaid
flowchart TD
  P0done["Phase 0 ✅<br/>M0 완료"] --> P1_2["P1-2 Notion DB·샘플"]
  P0done --> P1_1["P1-1 스파이크<br/>react-pdf 한글"]
  P0done --> P1_4["P1-4 zod 스키마"]
  P1_2 --> P1_3["P1-3 스파이크<br/>Notion data source"]
  P1_4 --> P1_5["P1-5 calcTotals"]
  P1_4 --> P1_6["P1-6 status·format"]
  P1_3 --> P1_7["P1-7 client·mappers"]
  P1_4 --> P1_7
  P1_7 --> P1_8["P1-8 getQuoteByToken"]
  P1_7 --> P1_9["P1-9 issue-tokens"]

  P1_8 --> P2_2["P2-2 page.tsx 분기"]
  P1_6 --> P2_2
  P2_2 --> P2_3["P2-3~P2-6 화면 컴포넌트"]
  P1_5 --> P2_3
  P1_1 --> P2_7["P2-7 Pretendard 웹"]
  P2_3 --> P2_9["P2-9 반응형·접근성 검증"]

  P1_1 --> P3_1["P3-1 폰트·테마"]
  P3_1 --> P3_2["P3-2~P3-3 QuotePdf"]
  P3_2 --> P3_5["P3-5 PDF Route Handler"]
  P2_2 --> P3_5
  P3_5 --> P3_6["P3-6 브라우저·인앱 검증"]

  P2_9 --> P4["Phase 4<br/>로깅·보안·품질·배포"]
  P3_6 --> P4
  P1_9 --> P4
  P4 --> Launch(["MVP 출시 · 시범 발송"])
```

```mermaid
gantt
  title MVP 일정 (작업일 기준, 버퍼 포함 상한)
  dateFormat YYYY-MM-DD
  axisFormat %m/%d
  excludes weekends
  section Phase 0
  P0-4~P0-6 남은 셋업        :p0, 2026-12-14, 1d
  section Phase 1
  스파이크 (P1-1, P1-3)       :p1a, after p0, 1.5d
  도메인·Notion (P1-4~P1-10)  :p1b, after p1a, 2.5d
  section Phase 2
  웹 화면 (P2-1~P2-9)         :p2, after p1b, 4d
  section Phase 3
  PDF (P3-1~P3-6)             :p3, after p2, 3.5d
  section Phase 4
  안정화·출시 (P4-1~P4-7)     :p4, after p3, 3d
```

> Phase 2와 Phase 3의 PDF 레이아웃 작업(P3-1~P3-3)은 Phase 1 완료 후 병행 가능하다. 1인 개발에서는 순차 진행을 기본으로 한다.

## 6. 리스크 및 대응 방안

| 리스크                                                                                                | 영향도 | 발생 가능성 | 대응 방안                                                                                            |
| ----------------------------------------------------------------------------------------------------- | ------ | ----------- | ---------------------------------------------------------------------------------------------------- |
| 형식이 맞는 무작위 토큰 대량 요청으로 Notion rate limit(초당 3회) 소진 (null 캐시는 같은 토큰만 막음) | 중간   | 낮음        | 1차는 수용. 운영 중 429가 보이면 Vercel Firewall rate limit 또는 proxy 단 제한 추가 (Post-MVP)       |
| react-pdf 한글 줄바꿈·자간·폰트 임베드 품질 문제                                                      | 높음   | 중간        | **P1-1 스파이크로 앞당겨 검증**. 실패 시 FR-11(print CSS)을 Must로 격상하고 PDF 범위 재협의          |
| Notion API 2025-09 data source 전환으로 조회 방식 불일치 (`@notionhq/client` v5)                      | 높음   | 중간        | P1-3 스파이크에서 API·SDK 버전 고정, 조회 코드를 `lib/notion/` 안에만 둠                             |
| 작성자가 Notion 속성 이름·타입 변경                                                                   | 높음   | 중간        | 속성 이름 상수를 `mappers.ts`에 집중, zod 실패 시 Sentry에 필드명 기록 (P4-1)                        |
| `cacheComponents` 환경에서 요청 시점 판정(`new Date()`)으로 프리렌더 실패                             | 중간   | 높음        | 만료 판정을 캐시 밖 동적 경계에서 수행, 착수 전 `node_modules/next/dist/docs/` 캐싱 문서 확인 (P2-2) |
| Asia/Seoul 만료 경계 오판 (Vercel 서버 TZ는 UTC)                                                      | 높음   | 중간        | `now` 주입형 순수 함수 + 경계 테스트 (P1-6, P0-5)                                                    |
| 카카오톡 인앱 브라우저에서 PDF 다운로드 차단                                                          | 중간   | 높음        | P3-6에서 실측, 필요 시 "외부 브라우저로 열기" 안내 UI 추가 (Q7)                                      |
| 폰트 파일이 Vercel 함수 번들에 포함되지 않음 / 함수 크기·콜드 스타트 증가                             | 중간   | 중간        | 2굵기만(약 5.4MB), `outputFileTracingIncludes`로 포함 보장, 프리뷰 배포로 조기 확인 (P3-1, P4-5)     |
| 자동 테스트 부재로 금액 계산 회귀                                                                     | 높음   | 낮음        | (제안) Vitest로 `lib/quote/*` 단위 테스트 (P0-5)                                                     |
| 링크 유출                                                                                             | 중간   | 중간        | 토큰 삭제로 회수(흐름 D), 유효기간 설정 권장, PIN은 Post-MVP                                         |
| 수정 내용이 최대 5분 늦게 반영                                                                        | 낮음   | 높음        | 운영 가이드에 명시 (P4-7), 필요 시 웹훅(P5-4)                                                        |
| 서버리스 인스턴스별 메모리 캐시로 Notion 호출 증가                                                    | 낮음   | 낮음        | MVP 트래픽에서는 허용, 지표 악화 시 `'use cache: remote'` (P5-5)                                     |

## 7. PRD에서 확인이 필요한 사항 (Open Questions)

PRD §13.3 미해결 질문 + 로드맵 작성 중 추가로 발견한 사항.

- [ ] **Q1. 부가세 방식** — 면세·부가세 포함 단가 견적이 있는가? 있으면 `부가세 방식` 속성 추가 필요 (현재 가정: 모두 별도) → P1-4, P1-5, P2-3, P3-2
- [ ] **Q2. 원 미만 처리** — 부가세 원 미만 버림 가정. 반올림을 원하는가? → P1-5
- [ ] **Q3. 공급자 정보 위치와 실제 값** — `siteConfig.issuer`(코드) 유지 vs Notion `설정` 페이지. 실제 사업자 정보·로고 파일 제공 시점은? → P0-4, P2-3, P3-2
- [ ] **Q4. 배포 대상** — Vercel 무료 플랜 확정인가? (PDF 함수 실행 시간·번들 크기 제한) → P3-1, P4-5
- [ ] **Q5. 도메인** — `NEXT_PUBLIC_SITE_URL`에 쓸 도메인이 정해졌는가? 토큰 발급 후 도메인을 바꾸면 이미 보낸 링크가 깨진다 → P1-9, P4-5
- [x] **Q6. `만료` 상태 동기화** — **결정 (2026-12-26): 스크립트는 토큰 발급만. 상태는 작성자가 수동 관리** (앱의 만료 판정은 날짜 기준이라 영향 없음). — 유효기간 경과 시 Notion `상태`를 `만료`로 바꾸는 작업을 스크립트가 해야 하는가, 수동인가? (앱 판정에는 영향 없음) → P1-9
- [ ] **Q7. 카카오톡 인앱 브라우저 안내** — 다운로드가 막히면 "외부 브라우저로 열기" 안내를 넣을 것인가? → P3-6
- [x] **Q8. (추가) 테스트 러너 도입** — **결정 (2026-12-13): Vitest 도입, 2026-12-26 P0-5로 완료.** — PRD·`CLAUDE.md`는 테스트 러너 없이 `typecheck`·`lint`·`format:check`만 요구한다. 금액·만료 경계 검증을 위해 Vitest를 도입할 것인가? → P0-5, P1-5, P1-6
- [x] **Q9. (추가) KPI 로그 수집 경로** — **결정 (2026-12-26): `LOG_LEVEL=info` + Vercel 로그 검색** (README '열람·다운로드 집계'). — `logger`는 프로덕션에서 `warn` 이상만 출력하므로 `logger.info` 열람·다운로드 로그가 남지 않는다. 프로덕션 로그 레벨 조정, Sentry breadcrumb/metric, Vercel Analytics 중 무엇으로 다운로드율을 집계할 것인가? → P4-2
- [ ] **Q10. (추가) 품목 100개 초과 처리** — PRD는 최대 100개로 제한한다. 초과 시 오류 화면(검증 실패)으로 처리해도 되는가, 앞 100개만 표시하는가? → P1-4, P1-8
- [ ] **Q11. (추가) 견적번호 중복** — 작성자가 직접 입력하므로 중복 가능. 파일명 외 영향이 없으므로 허용해도 되는가? → P1-4

## 8. 품질 기준

- **테스트**
  - 필수: `npm run typecheck && npm run lint && npm run format:check` 통과 (PRD §4)
  - (제안) 단위: `src/lib/quote/*`(calc·status·format) 분기 커버리지 100% — FR-03 예시, 품목 0개, KST 만료 경계, 한글 금액 표기 경계값
  - 통합(수동): P1-2 샘플 5건으로 FR-01~FR-10 수용 기준 표(PRD §3.1)를 체크리스트로 실행, 결과를 PR에 기록
  - E2E: MVP 범위 외. 브라우저·인앱 다운로드는 P3-6 수동 검증으로 대체
- **코드 리뷰 규칙**
  - 기능 추가·로직 변경 후 `code-reviewer` 서브에이전트 리뷰 필수 (사소한 오타 수정 제외)
  - 커밋 메시지는 한국어, Task ID 포함 (예: `feat: 견적서 상세 화면 분기 처리 (P2-2)`)
  - `any` 금지, `console.*` 대신 `logger`, Notion 접근 모듈은 `import "server-only"`, 디자인 토큰은 `globals.css`에서만, 공급자 정보는 `siteConfig`에서만
  - Next.js 16 API 사용 전 `node_modules/next/dist/docs/` 관련 문서 확인
- **성능 기준**
  - 캐시 적중 상세 페이지: 모바일 4G LCP ≤ 2.5초 / 캐시 미적중 TTFB ≤ 2초
  - PDF: 품목 30개 서버 처리 ≤ 3초, 파일 ≤ 1MB
  - 캐시 미적중 1건당 Notion 호출 2회 이하, 형식이 틀린 토큰은 0회
- **접근성 / 반응형 기준**
  - WCAG 2.1 AA: 품목 표 `<table>`·`<th scope>`, 금액·상태는 색상만으로 구분하지 않음, 본문 명도 대비 4.5:1 이상
  - 375 / 768 / 1280px 검증, 768px 미만은 카드 목록, 375px에서 가로 스크롤 없음
  - 날짜 표시·만료 판정은 모두 Asia/Seoul

## 9. 범위 외 (Won't Have this time)

PRD §1.3 비목표 및 §12 Post-MVP 항목이다.

- 웹에서 견적서를 작성·수정하는 관리자 화면 (작성은 Notion에서만)
- 회원가입·로그인, 다중 사용자(팀)·다중 사업자(Notion OAuth)
- 클라이언트 온라인 승인·전자서명·코멘트
- 이메일·카카오톡 자동 발송, 열람 알림
- 결제·세금계산서 발행 연동, 견적서 → 청구서 전환
- 다국어, 외화 표기
- Notion 웹훅 기반 실시간 반영 (MVP는 최대 5분 캐시 만료)
- PIN 보호, `'use cache: remote'` 공유 캐시
- 배포된 앱에서 토큰을 발급·수정하는 엔드포인트 (토큰 발급은 로컬 스크립트 전용)
