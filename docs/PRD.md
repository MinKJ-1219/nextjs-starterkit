# 견적서 웹 뷰어 MVP PRD

| 항목      | 내용                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| 문서 버전 | v0.1 (초안)                                                                           |
| 작성일    | 2026-11-15                                                                            |
| 상태      | 검토 대기                                                                             |
| 생성 근거 | `docs/PROMPT.md`                                                                      |
| 대상 범위 | 1인 개발자 기준 **약 2주** 안에 출시할 수 있는 MVP                                    |
| 출시 계획 | 1차(최소 경로) / 2차로 나눠 출시. 요구사항은 그대로이며 순서는 `ROADMAP.md` §4.0 참고 |

---

## 1. 개요

### 1.1 문제 정의

프리랜서와 소규모 사업자는 이미 Notion으로 고객·프로젝트를 관리하지만, 견적서를
보낼 때마다 아래 과정을 거친다.

1. Notion 내용을 엑셀·한글·Word 템플릿에 다시 옮겨 적는다.
2. PDF로 변환해 이메일이나 메신저에 첨부한다.
3. 금액이 바뀌면 1~2단계를 처음부터 반복하고, 클라이언트는 어떤 파일이 최신인지
   헷갈린다.

Notion 페이지를 그대로 공개 공유하면 내부 메모나 다른 견적까지 노출될 수 있고,
견적서다운 양식(공급자 정보, 합계, 부가세)도 갖출 수 없다.

### 1.2 목표

| ID  | 목표                                                                                     |
| --- | ---------------------------------------------------------------------------------------- |
| G-1 | 작성자는 **Notion에만 입력**하고, 별도 문서 작업 없이 클라이언트에게 링크 하나를 보낸다. |
| G-2 | 클라이언트는 **로그인 없이** 모바일·데스크톱에서 견적서를 열람한다.                      |
| G-3 | 클라이언트는 버튼 한 번으로 **한글이 깨지지 않는 PDF**를 내려받는다.                     |
| G-4 | 링크를 모르는 제3자는 견적서에 접근할 수 없다.                                           |

### 1.3 비목표 (MVP에서 하지 않는 것)

- 웹에서 견적서를 작성·수정하는 관리자 화면 (작성은 **Notion에서만**)
- 회원가입·로그인, 다중 사용자(팀)·다중 사업자 지원
- 클라이언트의 온라인 승인·전자서명·코멘트
- 이메일·카카오톡 자동 발송
- 결제·세금계산서 발행 연동
- 다국어, 외화 표기
- Notion 웹훅을 이용한 실시간 반영 (MVP는 시간 기반 캐시 만료로 처리)

---

## 2. 사용자와 시나리오

### 2.1 페르소나

| 구분      | **견적 작성자 — "김프리"**                               | **견적 수신 클라이언트 — "박담당"**                             |
| --------- | -------------------------------------------------------- | --------------------------------------------------------------- |
| 역할      | 1인 웹 개발 프리랜서, 이 앱의 운영자                     | 외주를 맡기는 중소기업 마케팅 담당자                            |
| 사용 환경 | 데스크톱 Notion 앱                                       | 메신저로 받은 링크를 **모바일**에서 먼저 연다                   |
| 기술 수준 | Notion DB와 속성 편집에 익숙, `.env` 설정 가능           | 비개발자, 링크와 PDF만 다룸                                     |
| 원하는 것 | 견적 작성을 Notion 한 곳에서 끝내고 링크로 전달하기      | 금액과 유효기간을 빠르게 확인하고, 결재용 PDF를 사내에 공유하기 |
| 불편한 것 | 양식 옮겨 적기, 버전 관리, 수정할 때마다 PDF 다시 만들기 | 앱 설치·로그인 요구, 모바일에서 깨지는 표, 한글 깨진 PDF        |

### 2.2 핵심 사용자 흐름

**흐름 A — 견적 작성과 발송 (작성자)**

1. Notion `견적서` DB에 새 페이지를 만들고 클라이언트명·발행일·유효기간을 입력한다.
2. `견적 품목` DB에 품목 행을 추가하고 `견적서` Relation으로 연결한다.
3. 상태를 `작성중` → `발송`으로 바꾼다.
4. 로컬에서 `npm run issue-tokens`를 실행하면, 공유 토큰이 비어 있는 `발송` 상태
   견적서에 토큰이 채워지고 공유 URL이 터미널에 출력된다.
5. 출력된 URL(`https://<도메인>/q/<토큰>`)을 클라이언트에게 메신저로 보낸다.

**흐름 B — 열람과 다운로드 (클라이언트)**

1. 링크를 연다 → 견적서 상세 화면이 표시된다.
2. 품목, 공급가액, 부가세, 합계, 유효기간을 확인한다.
3. `PDF 다운로드` 버튼을 누르면 `견적서_<견적번호>_<클라이언트명>.pdf`가 저장된다.

**흐름 C — 수정 (작성자)**

1. Notion에서 품목이나 금액을 수정한다.
2. 캐시 만료 시간(최대 5분, §6.4) 안에 같은 링크에 수정 내용이 반영된다. 링크를
   다시 보낼 필요가 없다.

**흐름 D — 링크 회수 (작성자)**

1. Notion에서 상태를 `작성중`으로 되돌리거나 `공유 토큰` 값을 지운다.
2. 캐시 만료 시간 이후 기존 링크는 404를 반환한다.

---

## 3. 기능 요구사항

우선순위: **P0** = MVP 필수, **P1** = MVP에 넣되 일정이 밀리면 제외 가능,
**P2** = 시간이 남을 때.

| ID    | 기능                    | 우선순위 | 설명                                                                                  |
| ----- | ----------------------- | -------- | ------------------------------------------------------------------------------------- |
| FR-01 | 토큰 기반 견적서 조회   | P0       | `/q/[token]`에서 토큰과 일치하는 견적서를 Notion에서 조회해 렌더링                    |
| FR-02 | 공개 상태 필터          | P0       | `발송`·`승인` 상태만 공개, 그 외 상태는 404                                           |
| FR-03 | 금액 계산               | P0       | 품목별 금액, 공급가액, 부가세(10%), 합계를 앱에서 계산해 표시                         |
| FR-04 | PDF 다운로드            | P0       | `/q/[token]/pdf`에서 한글 폰트가 임베드된 PDF를 첨부 파일로 응답                      |
| FR-05 | 만료 처리               | P0       | 유효기간이 지난 견적서는 상세 대신 만료 안내 화면 표시, PDF 다운로드 차단             |
| FR-06 | 검색 노출 차단          | P0       | 견적서 페이지와 PDF에 `noindex, nofollow` 적용                                        |
| FR-07 | 데이터 검증             | P0       | Notion 응답을 zod로 검증, 필수 속성 누락 시 클라이언트에는 오류 화면, 상세는 Sentry로 |
| FR-08 | 반응형 열람             | P0       | 375px 폭에서 가로 스크롤 없이 모든 정보 확인 가능                                     |
| FR-09 | 공유 토큰 발급 스크립트 | P0       | `npm run issue-tokens`로 토큰이 없는 `발송` 견적서에 토큰을 채우고 URL 출력           |
| FR-10 | 공급자 정보 표시        | P0       | 상호, 대표자, 사업자등록번호, 연락처를 `siteConfig.issuer`에서 읽어 웹·PDF에 표시     |
| FR-11 | 인쇄 스타일             | P1       | 브라우저 인쇄 시 헤더·버튼을 숨기고 A4에 맞춘 print CSS 적용                          |
| FR-12 | 승인 상태 배지          | P1       | `승인` 상태면 상단에 "승인됨" 배지 표시                                               |
| FR-13 | 비고·계좌 정보          | P1       | Notion `비고` 속성과 입금 계좌(`siteConfig.issuer.bankAccount`)를 하단에 표시         |
| FR-14 | 로딩 스켈레톤           | P2       | 캐시가 없을 때 Notion 응답 동안 Skeleton 표시                                         |
| FR-15 | 다크 모드 열람          | P2       | 웹 화면은 기존 next-themes 다크 모드 지원 (PDF는 항상 라이트)                         |

### 3.1 P0 수용 기준

| ID    | Given                                                      | When                                   | Then                                                                                                            |
| ----- | ---------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| FR-01 | 상태 `발송`, 토큰 `abc…`인 견적서가 있다                   | `/q/abc…`에 접속한다                   | 견적번호·클라이언트명·발행일·유효기간·품목 표·합계가 표시된다                                                   |
| FR-01 | 존재하지 않는 토큰                                         | `/q/없는토큰`에 접속한다               | `not-found` 화면과 HTTP 404가 반환되고, 토큰이 존재하는지 여부를 드러내는 문구는 없다                           |
| FR-02 | 상태 `작성중`인 견적서에 토큰이 있다                       | 해당 URL에 접속한다                    | 존재하지 않는 토큰과 **같은** 404 화면이 반환된다                                                               |
| FR-03 | 품목 (수량 3, 단가 100,000), (수량 1, 단가 55,500)         | 상세 화면을 연다                       | 공급가액 355,500원, 부가세 35,550원, 합계 391,050원이 표시된다 (부가세는 원 단위 미만 버림)                     |
| FR-03 | 품목이 0개                                                 | 상세 화면을 연다                       | 표 영역에 "등록된 품목이 없습니다"가 표시되고 합계는 0원이다                                                    |
| FR-04 | 공개 상태의 유효한 견적서                                  | `PDF 다운로드`를 누른다                | `Content-Type: application/pdf`, `Content-Disposition: attachment`로 응답하고, 파일을 열면 한글이 정상 표시된다 |
| FR-04 | 품목이 30개인 견적서                                       | PDF를 내려받는다                       | 품목 표가 여러 페이지로 나뉘고, 각 페이지에 표 머리글이 반복되며, 합계는 마지막 페이지에만 표시된다             |
| FR-05 | 유효기간이 2026-11-10이고 오늘이 2026-11-15 (Asia/Seoul)   | 상세 URL에 접속한다                    | 만료 안내 화면과 작성자 연락처가 표시되고, 금액은 표시되지 않는다                                               |
| FR-05 | 위와 같은 만료 견적서                                      | `/q/<token>/pdf`를 직접 호출한다       | HTTP 410이 반환되고 PDF는 생성되지 않는다                                                                       |
| FR-06 | 공개 견적서                                                | 페이지 HTML과 PDF 응답 헤더를 확인한다 | `<meta name="robots" content="noindex, nofollow">`와 `X-Robots-Tag: noindex` 헤더가 있다                        |
| FR-07 | Notion에서 `발행일` 속성 값이 비어 있다                    | 상세 URL에 접속한다                    | 클라이언트에게는 일반 오류 화면이 표시되고, `logger.error`가 누락 필드명과 함께 Sentry 이벤트를 남긴다          |
| FR-08 | 375×667 뷰포트                                             | 상세 화면을 연다                       | 가로 스크롤이 없고, 품목은 카드 목록으로 표시되며, 다운로드 버튼이 첫 화면 하단 고정 영역에 보인다              |
| FR-09 | 토큰이 비어 있는 `발송` 견적서 2건, 토큰이 있는 견적서 1건 | `npm run issue-tokens`를 실행한다      | 2건에만 새 토큰이 저장되고, 2개의 공유 URL이 출력되며, 기존 토큰은 변경되지 않는다                              |
| FR-10 | `siteConfig.issuer`에 사업자 정보가 있다                   | 상세 화면과 PDF를 확인한다             | 두 곳 모두 같은 공급자 정보가 표시된다                                                                          |

---

## 4. 비기능 요구사항

| 구분      | 요구사항                                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 성능      | 캐시가 있는 견적서 상세 페이지: 모바일(4G) **LCP 2.5초 이하**. 캐시가 없을 때 서버 응답(TTFB) 2초 이하                                  |
| 성능      | PDF 생성: 품목 30개 기준 서버 처리 **3초 이하**, 파일 크기 **1MB 이하** (임베드 시 사용 글리프만 서브셋)                                |
| 보안      | `NOTION_API_KEY`는 서버 전용. `NEXT_PUBLIC_` 접두사 금지, Notion 모듈은 `import "server-only"`로 클라이언트 번들 유입 차단              |
| 보안      | 공유 토큰은 128비트 이상 무작위 값(`crypto.randomBytes(16)`의 base64url, 22자). Notion 페이지 ID는 URL·HTML·PDF 어디에도 노출하지 않음  |
| 보안      | `/q/*` 응답에 `Referrer-Policy: no-referrer`를 적용해 외부 링크 클릭 시 토큰이 Referer로 새지 않게 함                                   |
| 보안      | 클라이언트에게 표시하는 오류 문구에 Notion 원본 오류 메시지·스택을 포함하지 않음                                                        |
| 접근성    | 품목 표는 `<table>`·`<th scope>` 시맨틱 마크업 사용, 금액은 색상만으로 구분하지 않음, 본문 텍스트 명도 대비 4.5:1 이상 (WCAG 2.1 AA)    |
| 반응형    | 기준 폭 375px / 768px / 1280px에서 레이아웃 검증. 768px 미만에서는 품목 표 대신 카드 목록                                               |
| 브라우저  | Next.js 16 기본 지원 브라우저(Chrome·Edge·Firefox·Safari 최신 버전, iOS Safari 포함). 카카오톡 인앱 브라우저에서 PDF 다운로드 동작 확인 |
| 시간대    | 날짜 표시와 만료 판정은 모두 **Asia/Seoul** 기준. 유효기간 당일 23:59:59까지 유효                                                       |
| 관측성    | 서버 오류는 `logger.error`로 기록해 Sentry로 전송. 견적서 열람·PDF 다운로드는 `logger.info`로 토큰 앞 6자만 남겨 기록                   |
| 코드 품질 | `any` 금지, TypeScript strict 통과, `npm run typecheck && npm run lint && npm run format:check` 통과                                    |

---

## 5. Notion 데이터 모델

견적서와 품목을 **두 개의 데이터베이스와 Relation**으로 구성한다 (근거는 §8.1).
앱은 아래 **속성 이름을 그대로** 사용하므로, 이름을 바꾸면 `src/lib/notion/schema.ts`의
매핑도 함께 바꿔야 한다.

### 5.1 `견적서` DB

| 속성 이름  | Notion 타입          | 필수 | 예시               | 비고                                                |
| ---------- | -------------------- | ---- | ------------------ | --------------------------------------------------- |
| 제목       | Title                | ✅   | 쇼핑몰 리뉴얼 견적 | 견적서 제목                                         |
| 견적번호   | Rich text            | ✅   | Q-2026-0042        | 작성자가 직접 입력. 파일명에도 사용                 |
| 클라이언트 | Rich text            | ✅   | (주)예시상사       | 수신처                                              |
| 담당자     | Rich text            |      | 박담당 님          | 수신 담당자                                         |
| 발행일     | Date                 | ✅   | 2026-11-15         | 시간 없이 날짜만                                    |
| 유효기간   | Date                 | ✅   | 2026-12-15         | 이 날짜까지 유효 (§4 시간대)                        |
| 상태       | Status               | ✅   | 발송               | `작성중` / `발송` / `승인` / `만료` 네 값 고정      |
| 공유 토큰  | Rich text            |      | `f3K9…` (22자)     | 발급 스크립트가 채움. 비우면 링크 회수              |
| 품목       | Relation → 견적 품목 | ✅   | (품목 페이지들)    | 양방향 Relation                                     |
| 비고       | Rich text            |      | 착수금 50% 선지급  | P1                                                  |
| 공급가액   | Rollup / Formula     |      | 355,500            | **작성자 참고용**. 앱은 이 값을 쓰지 않고 직접 계산 |

### 5.2 `견적 품목` DB

| 속성 이름 | Notion 타입       | 필수 | 예시               | 비고                                    |
| --------- | ----------------- | ---- | ------------------ | --------------------------------------- |
| 품목명    | Title             | ✅   | 메인 페이지 디자인 |                                         |
| 견적서    | Relation → 견적서 | ✅   | 쇼핑몰 리뉴얼 견적 |                                         |
| 규격      | Rich text         |      | 반응형 1식         |                                         |
| 수량      | Number            | ✅   | 3                  | 0 이상 정수                             |
| 단가      | Number (원)       | ✅   | 100000             | 0 이상 정수, 부가세 별도 금액           |
| 순서      | Number            |      | 1                  | 오름차순 정렬. 비어 있으면 생성 시각 순 |

### 5.3 앱 내부 타입 (zod 스키마 예시)

Notion 응답은 속성 타입별 구조가 복잡하므로, 변환 함수에서 아래처럼 평평한 형태로
바꾼 뒤 zod로 검증한다. 검증에 실패하면 FR-07에 따라 처리한다.

```ts
// src/lib/quote/schema.ts
import { z } from "zod";

export const quoteStatusSchema = z.enum(["작성중", "발송", "승인", "만료"]);

export const quoteItemSchema = z.object({
  name: z.string().min(1),
  spec: z.string().optional(),
  quantity: z.number().int().nonnegative(),
  unitPrice: z.number().int().nonnegative(),
  order: z.number().optional(),
});

export const quoteSchema = z.object({
  title: z.string().min(1),
  quoteNumber: z.string().min(1),
  clientName: z.string().min(1),
  contactName: z.string().optional(),
  issuedAt: z.iso.date(), // "2026-11-15"
  validUntil: z.iso.date(),
  status: quoteStatusSchema,
  note: z.string().optional(),
  items: z.array(quoteItemSchema),
});

export type Quote = z.infer<typeof quoteSchema>;
```

계산 결과는 별도 타입으로 분리해 웹과 PDF가 **같은 계산 함수**를 사용한다.

```ts
// src/lib/quote/calc.ts
export type QuoteTotals = {
  supplyAmount: number; // 공급가액
  vat: number; // 부가세 (원 미만 버림)
  total: number; // 합계
};
```

---

## 6. 기술 설계

### 6.1 스택과 변경 사항

| 구분          | 사용 기술 / 변경                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| 기존 유지     | Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui(base-nova), zod, Sentry, logger              |
| 신규 의존성   | `@notionhq/client`, `@react-pdf/renderer`, `server-only`, `tsx`(개발 의존성, 토큰 스크립트 실행용)                |
| shadcn 추가   | `npx shadcn@latest add table` (Table 컴포넌트가 아직 없음)                                                        |
| 설정 변경     | `next.config.ts`에 `cacheComponents: true` 추가 (§6.4, §8.2)                                                      |
| 사용하지 않음 | TanStack Query, react-hook-form: 견적서 화면은 Server Component만으로 구성하므로 불필요. Provider에서도 제거 (M0) |

### 6.2 라우트 구조

```
src/app/
├── (site)/                    # 기존 헤더·푸터를 쓰는 일반 페이지 그룹
│   ├── layout.tsx             # SiteHeader + SiteFooter (루트 레이아웃에서 이동)
│   └── page.tsx               # 서비스 소개 랜딩 (P2, MVP는 간단한 안내 문구)
├── q/[token]/
│   ├── layout.tsx             # 최소 레이아웃 + robots noindex 메타데이터
│   ├── page.tsx               # 견적서 상세 (Server Component)
│   ├── loading.tsx            # Skeleton (P2)
│   ├── not-found.tsx          # 견적서 전용 404 문구
│   └── pdf/route.ts           # GET → PDF 응답
├── layout.tsx                 # html/body, Providers만 남김
└── ...                        # error.tsx, global-error.tsx, not-found.tsx 유지
```

- 현재 루트 `layout.tsx`가 `SiteHeader`·`SiteFooter`를 직접 렌더링하므로, 견적서
  화면에 사이트 헤더·푸터가 노출되지 않도록 **라우트 그룹 `(site)`로 옮긴다**.
- 동적 라우트의 `params`는 Promise이므로 `PageProps<'/q/[token]'>`,
  `RouteContext<'/q/[token]/pdf'>` 헬퍼로 타입을 지정하고 `await params`로 읽는다.
- 토큰 형식(`/^[A-Za-z0-9_-]{22}$/`)이 맞지 않으면 Notion을 호출하지 않고 바로
  `notFound()`를 호출한다 (불필요한 API 호출과 rate limit 소모 방지).

### 6.3 데이터 흐름

```mermaid
sequenceDiagram
  autonumber
  participant C as 클라이언트 브라우저
  participant P as /q/[token] (Server Component)
  participant R as /q/[token]/pdf (Route Handler)
  participant S as getQuoteByToken() — 'use cache'
  participant N as Notion API

  C->>P: GET /q/{token}
  P->>P: 토큰 형식 검사 (실패 → notFound)
  P->>S: getQuoteByToken(token)
  alt 캐시 적중
    S-->>P: Quote | null
  else 캐시 없음/만료
    S->>N: 견적서 DB 조회 (공유 토큰 = token)
    S->>N: 품목 DB 조회 (견적서 Relation = pageId)
    N-->>S: 원본 응답
    S->>S: 변환 + zod 검증
    S-->>P: Quote | null
  end
  P->>P: 상태·만료 판정 (요청 시점, Asia/Seoul)
  P-->>C: HTML (상세 / 만료 / 404)

  C->>R: GET /q/{token}/pdf
  R->>S: getQuoteByToken(token) (같은 캐시 재사용)
  R->>R: 상태·만료 판정 → renderToBuffer(<QuotePdf/>)
  R-->>C: application/pdf (attachment)
```

### 6.4 캐싱 전략

- `cacheComponents: true`를 켜고, Notion 조회 함수에 데이터 수준 캐시를 건다.

  ```ts
  // src/lib/notion/quotes.ts
  import "server-only";
  import { cacheLife, cacheTag } from "next/cache";

  /** 공유 토큰으로 견적서를 조회한다. 없거나 검증 실패 시 null. */
  export async function getQuoteByToken(token: string): Promise<Quote | null> {
    "use cache";
    cacheLife("quote"); // next.config.ts의 커스텀 프로필
    cacheTag(`quote:${token}`);
    // Notion 조회 → 변환 → quoteSchema.safeParse
  }
  ```

- 커스텀 프로필 `quote`: `stale 60초 / revalidate 60초 / expire 5분`. 흐름 C
  (최대 5분 안에 반영 — revalidate 이후 첫 요청은 이전 값을 받고 백그라운드 갱신)의 근거가 된다. 프리셋 `minutes`(stale 5분)는 클라이언트
  라우터 캐시가 5분간 유지되어 수정 반영이 느리므로 사용하지 않는다.
- **만료 판정은 캐시 안에서 하지 않는다.** `'use cache'` 함수 안에서 현재 시각을
  읽으면 캐시된 시각으로 고정되므로, 캐시 함수는 날짜 문자열만 반환하고 판정은
  요청 시점 코드에서 수행한다.
- 캐시 키에 토큰이 포함되므로 토큰별로 캐시가 분리된다. 존재하지 않는 토큰의
  `null` 결과도 캐시되어, **같은 토큰의 반복 요청**은 Notion을 다시 호출하지 않는다. 매번 다른 토큰을 대입하는 요청은 막지 못하므로 rate limit 대응은 ROADMAP §6 참고.
- 기본 `'use cache'`는 **서버 인스턴스 메모리**에 저장되므로, 서버리스 환경에서는
  인스턴스마다 첫 요청 때 Notion을 호출한다. MVP 트래픽(일 수십 건)에서는
  허용하고, 필요해지면 `'use cache: remote'`를 검토한다 (§12).
- Notion API rate limit(평균 초당 3회) 기준, 캐시가 없는 요청 1건 = 호출 2회
  (견적서 1 + 품목 1). 품목이 100개를 넘으면 페이지네이션으로 호출이 늘어나므로
  MVP는 **품목 최대 100개**로 제한한다.
- `revalidateTag`를 호출하는 경로(Notion 웹훅 수신)는 Post-MVP로 미룬다.

### 6.5 PDF 생성

- `@react-pdf/renderer`로 **서버(Route Handler)에서 생성**한다 (근거는 §8.4).
  이 패키지는 Next.js 기본 `serverExternalPackages` 목록에 포함되어 있어 별도
  번들 설정이 필요 없다.
- 응답 헤더:
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="quote.pdf"; filename*=UTF-8''<인코딩된 한글 파일명>`
  - `X-Robots-Tag: noindex`
  - `Cache-Control: private, no-store` (토큰 URL이 공유 캐시에 남지 않게)
- **한글 폰트**: Pretendard(SIL OFL) 정적 TTF의 Regular·Bold 두 굵기를
  `src/assets/fonts/`에 두고 `Font.register`로 등록한다. 가변 폰트와 WOFF2는
  react-pdf가 지원하지 않으므로 정적 TTF를 사용한다. **원본 TTF를 수정 없이** 저장소에
  포함한다 (P1-1 스파이크 결정, 2026-12-20): react-pdf가 임베드 시 실제 사용한 글리프만
  서브셋하므로 30품목 PDF가 약 24KB이고, KS X 1001 2,350자 서브셋은 `똠`·`뷁` 같은 음절이
  빠져 레이아웃이 깨지는 것을 확인했다. OFL 원문은 `src/assets/fonts/OFL.txt`.
- **한글 줄바꿈**: react-pdf의 기본 하이픈 처리가 한글 단어 중간에 하이픈을
  넣지 않도록 `Font.registerHyphenationCallback`을 지정하고, 긴 품목명이 셀
  안에서 줄바꿈되는지 FR-04 수용 기준으로 검증한다.
- **페이지 나눔**: 표 머리글에 `fixed` 속성을 주어 매 페이지에 반복하고, 합계
  블록은 `wrap={false}`로 분리되지 않게 한다. 각 페이지 하단에 `n / N` 표기.
- **웹과의 일관성**: 웹(`QuoteView`)과 PDF(`QuotePdf`)는 렌더러가 달라 마크업을
  공유할 수 없으므로 **데이터와 표시 규칙을 공유**한다.
  - 같은 `Quote` 타입, 같은 `calcTotals()`, 같은 `formatKrw()`·`formatDate()` 사용
  - 색상은 `globals.css` 토큰의 라이트 모드 값을 PDF 스타일 상수(`pdf-theme.ts`)로
    옮기고, 토큰을 바꿀 때 함께 수정하도록 파일 상단 주석에 명시
- 웹 화면 폰트도 같은 Pretendard를 `next/font/local`로 적용한다. 현재 Geist는
  `latin` 서브셋만 불러오므로 한글은 시스템 폰트로 표시되고 있다.

### 6.6 공유 토큰 발급 스크립트 (FR-09)

- `scripts/issue-tokens.ts`, 실행: `npm run issue-tokens` (`tsx` 사용).
- 동작: `상태 = 발송` **그리고** `공유 토큰이 비어 있음` 조건으로 조회 →
  각 페이지에 `crypto.randomBytes(16).toString("base64url")` 저장 → 공유 URL 출력.
- 이미 토큰이 있는 견적서는 건드리지 않는다. 링크 재발급은 토큰을 지운 뒤 다시
  실행한다.
- 스크립트는 로컬 개발 환경에서만 실행하며, 배포된 앱에는 토큰을 쓰는 엔드포인트를
  두지 않는다 (공개 앱에 Notion 쓰기 권한 경로를 만들지 않기 위해).

### 6.7 디렉터리 구조 제안

```
src/
├── assets/fonts/                  # Pretendard 원본 정적 TTF (PDF용)
├── components/quote/
│   ├── quote-view.tsx             # 상세 화면 조립 (Server)
│   ├── quote-header.tsx           # 견적번호·수신처·발행일·유효기간
│   ├── quote-issuer.tsx           # 공급자 정보
│   ├── quote-items-table.tsx      # md 이상: Table
│   ├── quote-items-list.tsx       # md 미만: 카드 목록
│   ├── quote-totals.tsx           # 공급가액·부가세·합계
│   ├── quote-expired.tsx          # 만료 안내
│   ├── download-button.tsx        # <a href download> 기반, "use client" 불필요
│   └── pdf/
│       ├── quote-pdf.tsx          # react-pdf Document
│       ├── pdf-theme.ts           # 색상·간격 상수
│       └── register-fonts.ts
├── config/site.ts                 # siteConfig.issuer 추가
├── lib/
│   ├── env.ts                     # 서버 환경변수 zod 검증
│   ├── notion/
│   │   ├── client.ts              # "server-only", Notion Client 싱글턴
│   │   ├── mappers.ts             # Notion 속성 → 평평한 객체
│   │   └── quotes.ts              # getQuoteByToken
│   └── quote/
│       ├── schema.ts              # zod 스키마
│       ├── calc.ts                # calcTotals
│       ├── status.ts              # isPublic, isExpired (Asia/Seoul)
│       └── format.ts              # formatKrw, formatDate
└── scripts/issue-tokens.ts        # (저장소 루트 scripts/)
```

### 6.8 환경변수

`.env.example`에 아래 항목을 추가하고, `src/lib/env.ts`에서 zod로 검증해 누락 시
빌드·기동 단계에서 즉시 실패하게 한다.

| 변수                                    | 노출 범위 | 설명                                           |
| --------------------------------------- | --------- | ---------------------------------------------- |
| `NOTION_API_KEY`                        | 서버 전용 | Notion Internal Integration 토큰               |
| `NOTION_QUOTES_DB_ID`                   | 서버 전용 | `견적서` DB ID                                 |
| `NOTION_ITEMS_DB_ID`                    | 서버 전용 | `견적 품목` DB ID                              |
| `NEXT_PUBLIC_SITE_URL`                  | 공개      | 발급 스크립트가 공유 URL을 만들 때 쓰는 도메인 |
| `NEXT_PUBLIC_SENTRY_DSN` 외 Sentry 변수 | 기존      | 변경 없음                                      |
| `LOG_LEVEL` (선택, P4-2)                | 서버 전용 | 로그 출력 기준. 프로덕션 KPI 로그는 `info`     |

Notion Integration에는 **읽기 권한**과, 발급 스크립트용 **콘텐츠 업데이트 권한**만
부여하고 두 DB에만 연결한다.

### 6.9 공급자 정보

`siteConfig`에 `issuer` 객체(상호, 대표자, 사업자등록번호, 주소, 연락처, 이메일,
입금 계좌)를 추가한다. 로고는 Notion 파일 URL이 1시간 뒤 만료되는 문제를 피하기
위해 `public/brand/logo.png` 정적 파일로 두고 웹·PDF가 같은 파일을 쓴다.
`siteConfig.name`·`description`도 서비스명으로 교체한다.

---

## 7. 화면 명세

### 7.1 견적서 상세 (`/q/[token]`)

| 영역      | 내용                                                                          | 사용할 컴포넌트                    |
| --------- | ----------------------------------------------------------------------------- | ---------------------------------- |
| 상단      | 로고, "견적서" 제목, 견적번호, 상태 배지(승인 시)                             | `Badge`                            |
| 수신·발신 | 왼쪽: 수신(클라이언트·담당자) / 오른쪽: 공급자 정보. 모바일에서는 세로로 쌓임 | `Card`, `Separator`                |
| 일자      | 발행일, 유효기간 (남은 일수 7일 이하이면 "D-n" 강조)                          | `Badge` (variant `outline`)        |
| 합계 요약 | **합계 금액을 품목 표보다 위에** 크게 표시 (모바일 첫 화면에서 확인)          | `Card`                             |
| 품목      | md 이상: 번호·품목명·규격·수량·단가·금액 표 / md 미만: 품목별 카드            | `Table` (신규 추가), `Card`        |
| 금액 상세 | 공급가액, 부가세(10%), 합계                                                   | `Separator`                        |
| 비고·계좌 | Notion 비고, 입금 계좌 (P1)                                                   | `Card`                             |
| 다운로드  | 데스크톱: 상단 우측 버튼 / 모바일: 하단 고정 바                               | `Button` (`render`로 `<a>` 렌더링) |

- 금액은 `Intl.NumberFormat("ko-KR")` + "원", 숫자 열은 우측 정렬과 `tabular-nums`.
- 인쇄 시(P1) 다운로드 버튼과 하단 고정 바는 `print:hidden`으로 숨긴다.

### 7.2 PDF 레이아웃 (A4 세로)

```
┌──────────────────────────────────────────┐
│ [로고]                  견 적 서          │
│                         No. Q-2026-0042  │
├────────────────────┬─────────────────────┤
│ 수신: (주)예시상사 귀하 │ 공급자: 상호/대표/사업자번호 │
│ 담당: 박담당 님        │ 주소/연락처/이메일         │
├────────────────────┴─────────────────────┤
│ 발행일 2026-11-15   유효기간 2026-12-15    │
│ 합계 금액: 일금 삼십구만천오십원정 (₩391,050) │
├──────────────────────────────────────────┤
│ No │ 품목명 │ 규격 │ 수량 │ 단가 │ 금액     │ ← 매 페이지 반복
│ …                                          │
├──────────────────────────────────────────┤
│              공급가액 / 부가세 / 합계        │ ← 마지막 페이지
│ 비고 · 입금 계좌                            │
│                                   1 / 2    │
└──────────────────────────────────────────┘
```

- 한글 금액 표기("일금 … 원정")는 견적서 관행이므로 `formatKrwInWords()`로 생성 (P1).
- 여백 20mm, 본문 9pt, 표 머리글 배경은 `muted` 토큰의 라이트 값.

### 7.3 만료 화면

- 제목 "유효기간이 지난 견적서입니다", 견적번호·유효기간만 표시하고 금액은 숨긴다.
- 작성자 연락처(`siteConfig.issuer`)와 "재발행을 요청해 주세요" 안내.
- 컴포넌트: `Card`, `Button`(메일 링크 `mailto:`).

### 7.4 404·오류 화면

- `q/[token]/not-found.tsx`: "견적서를 찾을 수 없습니다. 링크를 다시 확인해 주세요."
  토큰이 없는 경우, 비공개 상태인 경우 모두 같은 문구.
- Notion 장애·검증 실패: 기존 `src/app/error.tsx`를 재사용하되 문구는 "잠시 후 다시
  시도해 주세요"로 통일. 원인은 Sentry에서만 확인.

---

## 8. 쟁점별 의사결정 기록

### 8.1 Notion 데이터 모델

| 선택지                                   | 장점                                             | 단점                                                                         |
| ---------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------- |
| A. 견적서 DB + 품목 DB (Relation)        | 속성 타입(Number)이 보장되어 검증 쉬움, 조회 2회 | 작성자가 두 DB를 오가야 함                                                   |
| B. 견적서 페이지 본문의 테이블 블록      | 작성이 직관적                                    | 셀이 전부 문자열이라 숫자 파싱 오류 위험, 블록 API 호출이 페이지 크기에 비례 |
| C. 견적서 DB에 품목을 JSON 텍스트로 저장 | 조회 1회                                         | 작성 경험이 매우 나쁨                                                        |

**권장: A.** 금액 계산의 정확성이 핵심이므로 타입이 보장되는 구조를 택한다.
견적서 페이지 안에 품목 DB의 **연결된 뷰(Linked view)**를 넣으면 작성자가 한 화면에서
편집할 수 있어 A의 단점이 상쇄된다.
금액 계산은 **앱에서** 한다. Notion Formula/Rollup은 작성자 참고용으로만 두고, 웹과
PDF가 같은 `calcTotals()`를 써야 두 결과가 어긋나지 않는다.

### 8.2 캐싱 방식

| 선택지                                             | 장점                                                      | 단점                                                    |
| -------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------- |
| A. `cacheComponents` + `'use cache'` + `cacheLife` | Next.js 16 문서의 기본 모델, 태그 기반 무효화로 확장 쉬움 | 앱 전체 렌더링 모델이 바뀌어 기존 데모 페이지 점검 필요 |
| B. 이전 모델 (`unstable_cache`)                    | 설정 변경 없음                                            | `unstable_` API, 문서상 이전 모델로 분류                |
| C. 캐시 없음                                       | 단순, 항상 최신                                           | 매 요청 Notion 호출 → 느리고 rate limit 위험            |

**권장: A.** 데모 페이지는 M0에서 삭제하므로 전환 비용이 작고, 이후 웹훅 기반
`revalidateTag` 도입(Post-MVP)이 자연스럽다.

### 8.3 접근 제어

| 선택지                                 | 장점                                 | 단점                                                             |
| -------------------------------------- | ------------------------------------ | ---------------------------------------------------------------- |
| A. 별도 무작위 공유 토큰 (Notion 속성) | 페이지 ID 비노출, 토큰만 지우면 회수 | 발급 절차(스크립트) 필요                                         |
| B. Notion 페이지 ID를 URL에 사용       | 구현 가장 단순                       | 회수 불가, 내부 식별자 노출, ID가 다른 Notion 공유 링크에도 등장 |
| C. 토큰 + 비밀번호(PIN)                | 링크 유출에도 안전                   | 클라이언트 경험 저하, MVP 범위 초과                              |

**권장: A.** 128비트 토큰이면 대입 공격은 현실적으로 불가능하다. 상태 필터(FR-02),
만료(FR-05), `noindex`(FR-06), `no-referrer`로 노출 경로를 줄인다. C는 Post-MVP.

### 8.4 PDF 생성

| 선택지                                        | 장점                                               | 단점                                                                           |
| --------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------ |
| A. 브라우저 인쇄 (`window.print` + print CSS) | 의존성 0, 웹과 디자인 100% 일치                    | "PDF로 저장"을 사용자가 직접 골라야 함, 모바일·인앱 브라우저에서 결과가 제각각 |
| B. `@react-pdf/renderer` 서버 생성            | 버튼 한 번에 동일한 파일, 서버리스에서 가볍게 동작 | 웹과 별도 레이아웃 작성, 한글 폰트 등록·줄바꿈 처리 필요                       |
| C. 헤드리스 브라우저 (Puppeteer/Playwright)   | 웹 화면을 그대로 PDF로 변환                        | Chromium 바이너리가 수십 MB라 서버리스 함수 크기·콜드 스타트 부담, 운영 복잡   |

**권장: B**를 주 경로로 쓰고, A는 FR-11(P1) 보조 수단으로 둔다. 목표 G-3(버튼
한 번, 한글 정상)을 가장 확실히 충족한다. 디자인 일관성은 §6.5의 "데이터·표시 규칙
공유" 원칙으로 관리한다.

### 8.5 공유 토큰 발급 위치

| 선택지                                    | 장점                       | 단점                                          |
| ----------------------------------------- | -------------------------- | --------------------------------------------- |
| A. 로컬 스크립트 (`npm run issue-tokens`) | 공개 앱에 쓰기 경로가 없음 | 작성자가 터미널을 써야 함                     |
| B. 관리용 Route Handler + 비밀 키         | 브라우저에서 발급 가능     | 공개 앱에 Notion 쓰기 경로 생성, 키 관리 필요 |
| C. 작성자가 토큰을 직접 입력              | 구현 없음                  | 추측 가능한 값을 넣을 위험                    |

**권장: A.** 페르소나 "김프리"는 개발자이므로 터미널 사용에 부담이 없다.

---

## 9. 구현 계획

### M0. 정리와 기반 (1일)

- [x] 데모 코드 삭제: `src/app/components`, `form-demo`, `query-demo`, `api/hello`,
      `src/lib/validations/contact.ts` — 완료 조건: `siteConfig.nav`에서 링크 제거, 빌드 통과
- [x] 루트 레이아웃의 헤더·푸터를 `(site)` 라우트 그룹으로 이동 — 완료 조건: `/`는 기존과 동일하게 보임
- [x] `siteConfig` 서비스명·`issuer` 정보 반영
- [x] `next.config.ts`에 `cacheComponents: true`와 `quote` 캐시 프로필 추가 — 완료 조건: `npm run build` 경고 없음
- [x] 의존성 설치(`@notionhq/client`, `@react-pdf/renderer`, `server-only`, `tsx`), `npx shadcn@latest add table`

### M1. Notion 연동 (2~3일)

- [x] Notion에 §5 구조로 두 DB 생성, Integration 연결, 샘플 견적서 3건(정상·만료·작성중) 입력
- [x] `src/lib/env.ts` 환경변수 검증, `.env.example` 갱신 (M0에서 선반영)
- [x] `notion/client.ts`, `mappers.ts`, `quotes.ts` 구현 — 완료 조건: 샘플 토큰으로 `Quote` 객체가 반환되고 잘못된 토큰은 `null`
- [x] `quote/schema.ts`, `calc.ts`, `status.ts`, `format.ts` 구현 — 완료 조건: FR-03 예시 금액, Asia/Seoul 만료 경계(당일 23:59:59) 수동 검증
- [ ] `scripts/issue-tokens.ts` — 완료 조건: FR-09 수용 기준 충족 (2026-12-26 구현 완료, 토큰 없는 견적서로 실데이터 검증 대기)

### M2. 웹 화면 (3일)

- [x] `/q/[token]` 페이지, 레이아웃(`noindex`), not-found, 만료 화면 — 완료 조건: FR-01·02·05·06 충족
- [x] `components/quote/*` 구현, 표/카드 반응형 전환 — 완료 조건: 375·768·1280px에서 FR-08 충족
- [x] Pretendard `next/font/local` 적용 (KS X 1001 WOFF2 서브셋)
- [x] `Referrer-Policy: no-referrer` 헤더 적용 (M0에서 선반영) (`next.config.ts`의 `headers`)

### M3. PDF (3일)

- [x] 폰트 등록(원본 TTF, 임베드 시 자동 서브셋), 한글 줄바꿈 처리
- [x] `QuotePdf` 레이아웃, 페이지 나눔, 페이지 번호 — 완료 조건: 품목 1개·30개·긴 품목명 샘플로 FR-04 충족
- [ ] `/q/[token]/pdf` Route Handler, 응답 헤더, 만료 시 410 — 완료 조건: Chrome·iOS Safari·카카오톡 인앱에서 다운로드 확인

### M4. 마무리와 배포 (2일)

- [ ] 오류 경로 `logger.error` 연결, Sentry에서 이벤트 확인 (연결 완료, Sentry DSN 설정 후 확인 대기)
- [x] 열람·다운로드 `logger.info` 기록 (`LOG_LEVEL=info`로 프로덕션 출력)
- [x] `npm run typecheck && npm run lint && npm run format:check` 통과 (+ `npm run test`, CI)
- [x] `code-reviewer` 서브에이전트 리뷰 반영 (1차 P4-4, 2차 2026-12-26)
- [ ] Vercel 배포, 환경변수 등록, 실제 클라이언트 1명에게 시범 발송

---

## 10. 리스크와 대응

| 리스크                                                                      | 영향 | 대응                                                                                            |
| --------------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------- |
| Notion API 버전 변경 (2025-09 버전부터 DB 조회가 data source 기반으로 바뀜) | 높음 | 구현 시점의 `@notionhq/client` 버전과 API 버전을 고정하고, 조회 코드를 `notion/` 모듈 안에만 둠 |
| 작성자가 Notion 속성 이름·타입을 바꿈                                       | 높음 | zod 검증 실패 시 Sentry에 필드명 기록, 속성 이름 상수를 한 파일(`mappers.ts`)에 모음            |
| react-pdf 한글 줄바꿈·자간 품질 문제                                        | 중간 | M3 첫날 긴 한글 품목명으로 스파이크 테스트, 해결 안 되면 A안(print CSS) 비중 확대 검토          |
| 폰트 파일 크기로 PDF·함수 용량 증가                                         | 중간 | Regular·Bold 두 굵기만 사용, PDF에는 사용 글리프만 임베드 (P1-1에서 약 24KB 확인)               |
| 링크 유출 (클라이언트가 사내외에 전달)                                      | 중간 | 토큰 삭제로 즉시 회수, 유효기간 설정 권장, Post-MVP로 PIN 검토                                  |
| 캐시로 인해 수정 내용이 최대 5분 늦게 반영                                  | 낮음 | 흐름 C에 명시해 작성자에게 안내. 급하면 토큰 재발급                                             |
| 서버리스 인스턴스별 메모리 캐시로 Notion 호출 증가                          | 낮음 | MVP 트래픽에서는 무시 가능. 지표 악화 시 `'use cache: remote'` 검토                             |
| `cacheComponents` 전환으로 기존 페이지 동작 변화                            | 낮음 | M0에서 데모 삭제 후 전환, 남는 페이지는 `/`, 에러·404뿐                                         |

---

## 11. 성공 지표

| 지표                      | 목표 (출시 후 4주)                           | 측정 방법                              |
| ------------------------- | -------------------------------------------- | -------------------------------------- |
| 견적서 1건 발송 소요 시간 | Notion 입력 완료 후 **2분 이내**에 링크 전달 | 작성자 자체 측정 (기존 방식 대비 비교) |
| PDF 다운로드율            | 열람된 견적서의 **50% 이상**                 | `logger.info` 열람·다운로드 로그 집계  |
| 서버 오류율               | 견적서 요청의 **1% 미만**                    | Sentry 이벤트 수 / 열람 로그 수        |
| 클라이언트 문의 건수      | "파일이 안 열려요/한글이 깨져요" **0건**     | 작성자 기록                            |
| 캐시 적중 시 LCP          | 모바일 **2.5초 이하**                        | Vercel Speed Insights 또는 Lighthouse  |

---

## 12. 향후 확장 (Post-MVP)

- **온라인 승인·서명**: 클라이언트가 "승인" 버튼을 누르면 Notion 상태를 `승인`으로 변경
  (Server Action + 쓰기 권한, 승인자 이름·시각 기록)
- **실시간 반영**: Notion 웹훅 → Route Handler에서 서명 검증 후 `revalidateTag('quote:<token>')`
- **열람 알림**: 클라이언트가 처음 열람하면 작성자에게 이메일·슬랙 알림
- **PIN 보호**: 민감한 견적서에 4~6자리 PIN 추가
- **견적서 → 청구서(인보이스) 전환**: 같은 데이터 모델에 문서 유형 속성 추가
- **다중 사업자**: Notion OAuth 연동, 사업자별 공급자 정보·브랜딩
- **이메일 발송**: 공유 링크와 PDF를 첨부해 앱에서 직접 발송
- **공유 캐시**: `'use cache: remote'`로 인스턴스 간 캐시 공유
- **결제 연동**: 승인 후 계약금 결제 링크

---

## 13. 부록

### 13.1 참고한 Next.js 16 문서 (`node_modules/next/dist/docs/01-app/`)

| 문서                                                                     | 반영한 내용                                                  |
| ------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `01-getting-started/08-caching.md`                                       | `cacheComponents` 활성화, `'use cache'` 데이터 수준 캐싱     |
| `01-getting-started/09-revalidating.md`                                  | `cacheTag`, `revalidateTag(tag, 'max')` (Post-MVP 웹훅)      |
| `03-api-reference/04-functions/cacheLife.md`                             | 프리셋 프로필 값, 커스텀 프로필 정의                         |
| `01-getting-started/15-route-handlers.md`                                | Cache Components 사용 시 GET Route Handler 동작              |
| `03-api-reference/03-file-conventions/dynamic-routes.md`                 | `params`가 Promise, `PageProps`·`RouteContext` 타입 헬퍼     |
| `03-api-reference/04-functions/generate-metadata.md`                     | `robots` 메타데이터                                          |
| `03-api-reference/05-config/01-next-config-js/serverExternalPackages.md` | `@react-pdf/renderer`가 기본 외부 패키지 목록에 포함됨       |
| `02-guides/data-security.md`                                             | `server-only`로 서버 전용 모듈 보호                          |
| `02-guides/environment-variables.md`                                     | `NEXT_PUBLIC_` 접두사가 없는 변수는 브라우저에 노출되지 않음 |

### 13.2 용어집

| 용어        | 뜻                                                                    |
| ----------- | --------------------------------------------------------------------- |
| 공유 토큰   | 견적서마다 발급하는 22자 무작위 문자열. URL에 포함되어 접근 권한 역할 |
| 공급가액    | 부가세를 제외한 품목 금액 합계                                        |
| 부가세      | 공급가액의 10% (원 미만 버림)                                         |
| 공개 상태   | `발송`, `승인`. 이 상태일 때만 웹에서 열람 가능                       |
| 서브셋 폰트 | 실제로 쓰는 글자만 남겨 용량을 줄인 폰트 파일                         |

### 13.3 미해결 질문

1. **부가세 처리**: 면세 사업자이거나 부가세 포함 단가로 견적하는 경우가 있는가?
   있다면 견적서 DB에 `부가세 방식`(별도/포함/면세) 속성을 추가해야 한다.
   (현재 가정: 모든 단가는 부가세 별도)
2. **원 미만 처리**: 부가세 원 미만을 버림으로 가정했다. 반올림을 원하는가?
3. **공급자 정보 위치**: `siteConfig.issuer`(코드)로 가정했다. Notion의 별도 `설정`
   페이지에서 관리하고 싶은가?
4. **배포 대상**: Vercel 무료 플랜으로 가정했다. 다른 플랫폼이면 PDF 함수 실행 시간
   제한을 다시 확인해야 한다.
5. **도메인**: 공유 URL에 쓸 도메인(`NEXT_PUBLIC_SITE_URL`)이 정해졌는가?
6. **`만료` 상태와 유효기간의 관계**: 유효기간이 지나면 앱이 자동으로 만료 처리한다.
   Notion `상태`를 `만료`로 바꾸는 작업도 스크립트가 해야 하는가, 아니면 수동인가?
7. **카카오톡 인앱 브라우저**: 인앱 브라우저에서 첨부 파일 다운로드가 막히는 경우
   "외부 브라우저로 열기" 안내가 필요한지 M3에서 확인 후 결정.
