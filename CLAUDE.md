# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

> **중요**: `package.json`의 `next` 버전은 `^16.2.12`로, 학습 데이터에 없는 최신
> 메이저 버전이다. App Router API, 설정 규칙, 파일 컨벤션이 익숙한 Next.js와
> 다를 수 있으므로, 코드를 작성하기 전에 `node_modules/next/dist/docs/`의
> 관련 문서를 먼저 확인할 것 (AGENTS.md 참고).

## 명령어

```bash
npm run dev          # 개발 서버 (Turbopack)
npm run build         # 프로덕션 빌드
npm run start          # 빌드 결과 실행
npm run lint            # ESLint 검사
npm run typecheck        # next typegen && tsc --noEmit (라우트 타입 생성 후 타입 검사)
npm run test               # Vitest 단위 테스트 (src/lib/quote/*.test.ts)
npm run format             # Prettier로 전체 파일 포맷
npm run format:check        # 포맷 여부만 검사 (CI용)
npm run issue-tokens         # 발송 견적서에 공유 토큰 발급 (로컬 전용, -- --dry-run 지원)
```

커밋 전 확인은 `typecheck` + `lint` + `format:check` + `test`. 단위 테스트는
`src/lib/quote/*`의 순수 함수만 대상으로 하며, 테스트 파일은 대상 옆에 `*.test.ts`로
둔다 (`server-only` 모듈·컴포넌트는 범위 밖). Vitest는 `@types/node@20`과 호환되는
4.x를 쓴다 (5.x는 `@types/node@22` 이상을 요구).

`npm audit fix --force`를 실행하지 말 것 — Next.js가 내부 번들링한
postcss/sharp 취약점에 대한 제안이 Next.js를 9.x로 다운그레이드시킨다.
Next.js 자체 업데이트로만 해결한다.

## 코드 리뷰

코드를 작성하거나 수정한 뒤에는 `.claude/agents/code-reviewer.md`에 정의된
`code-reviewer` 서브에이전트로 변경 사항을 검토한다. 이 에이전트는 읽기
전용(파일을 수정하지 않고 발견 사항만 보고)이며, 이 프로젝트의 컨벤션
(Server Component 기본값, `logger` 사용 강제, `globals.css` 토큰 세 블록
동기화, `siteConfig` 단일 소스 등)을 기준으로 정확성·보안·컨벤션 위반을
점검한다. 작은 오타 수정처럼 사소한 변경까지 매번 돌릴 필요는 없지만,
기능 추가나 로직 변경 후에는 리뷰를 건너뛰지 않는다.

## 아키텍처

Notion DB에 작성한 견적서를 공유 토큰 링크(`/q/[token]`)로 공개하고 PDF로
내려받게 하는 **견적서 웹 뷰어**다. 요구사항·설계의 단일 소스는 `docs/PRD.md`이며,
구현은 PRD §9 마일스톤(M0~M4) 순서를 따른다. 스택: Next.js 16 (App Router,
Turbopack, `cacheComponents`) · TypeScript strict · Tailwind CSS v4 · shadcn/ui
(`base-nova`) · next-themes · zod · `@notionhq/client` · `@react-pdf/renderer` · Sentry.

### 라우트 구조와 레이아웃

- `src/app/layout.tsx` — html/body + `Providers`만. 헤더·푸터 없음
- `src/app/(site)/` — 헤더·푸터가 있는 일반 페이지 그룹 (랜딩 `/`)
- `src/app/q/[token]/` — 견적서 화면(`page.tsx`)·PDF(`pdf/route.ts`). 사이트 헤더·푸터를
  노출하지 않도록 `(site)` 밖에 둔다

**`/q/[token]`이 실제 HTTP 404를 내는 구조 (깨뜨리지 말 것)**: `cacheComponents`에서는
Suspense 안에서 `notFound()`를 호출하면 이미 200이 확정된 뒤라 404가 나가지 않는다.
그래서 `page.tsx`는 `generateStaticParams`로 형식이 틀린 샘플 하나를 반환해 `params`를
Suspense 밖에서 읽고, 토큰 형식 검사 → `getQuoteByToken`(캐시) → 공개 판정까지 스트리밍 전에
끝낸다. 현재 시각이 필요한 만료 판정만 `<Suspense>` + `connection()` 안에서 한다.

`Providers`(`src/app/providers.tsx`)는 next-themes `ThemeProvider`만 감싼다.
견적서 화면은 Server Component만으로 구성하므로 TanStack Query·react-hook-form은
의도적으로 제거했다. 새 전역 컨텍스트가 필요할 때만 이 파일에 추가한다.

### 캐싱 (`next.config.ts`)

`cacheComponents: true`가 켜져 있다. Notion 조회 함수는 `'use cache'` +
`cacheLife("quote")`(stale/revalidate 60초, expire 5분) + `cacheTag`를 쓴다.
이 모드에서는 Server Component가 캐시 경계 밖에서 `new Date()`·`Math.random()`
등을 읽으면 프리렌더가 실패하므로 주의한다 (만료 판정은 캐시 함수 밖, 요청 시점에).
`revalidate`가 지난 첫 요청은 이전 값을 받고 백그라운드에서 갱신되므로(stale-while-revalidate),
수정 반영은 "다음 요청부터, 최대 5분"이다. 루트 `not-found.tsx`·`error.tsx`는 헤더·푸터 없이
표시되는 것이 의도된 동작이다 (견적서 화면과 공용).
`/q/*`에는 `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow`
헤더가 설정되어 있다. PDF Route Handler가 fs로 읽는 폰트(`src/assets/fonts/`, Pretendard
원본 TTF — 직접 서브셋 금지)와 로고는 `outputFileTracingIncludes`로 함수 번들에 포함한다.

### 환경변수와 서버 전용 코드

`src/lib/env.ts`의 `getServerEnv()`가 Notion 관련 변수를 zod로 지연 검증한다
(첫 호출 시점 — Notion을 안 쓰는 페이지 빌드는 막지 않음). Notion 키를 다루는
모듈은 반드시 `import "server-only"`로 시작한다. 목록은 `.env.example` 참고.

### 스타일링 — 토큰이 CSS에 있지 config에 없다

`tailwind.config.*` 파일이 존재하지 않는다. 모든 디자인 토큰(색상, radius,
사이드바/차트 색상 등)은 `src/app/globals.css`의 `@theme inline` 블록과
`:root`/`.dark`의 CSS 커스텀 프로퍼티(oklch)로 정의된다. 새 색상·폰트를
추가하거나 다크 모드 값을 바꾸려면 이 파일을 직접 수정해야 한다 — JS/TS
설정 파일을 찾지 말 것.

### shadcn/ui 컴포넌트

`src/components/ui/`의 컴포넌트는 `npx shadcn@latest add [name]`으로 생성된
것이므로, 직접 대폭 수정하기보다 CLI로 재설치하는 편이 낫다.
`components.json`이 별칭(`@/components`, `@/lib`, `@/ui`, `@/hooks`)과
`base-nova` 스타일, `neutral` 베이스 컬러를 정의한다.

현재 설치: badge, button, card, dropdown-menu, separator, skeleton, table.
필요한 컴포넌트는 그때그때 CLI로 추가한다.

### 설정 단일 소스

`src/config/site.ts`의 `siteConfig`가 서비스명, 설명, 공급자 정보(`issuer`: 상호·
대표자·사업자등록번호·연락처·입금 계좌·로고 경로)의 단일 소스다. 루트 metadata,
헤더·푸터, 견적서 웹 화면과 PDF가 모두 이 값을 참조한다 (`issuer`는 현재 placeholder).

### 로깅과 에러 트래킹

`console.log`를 직접 쓰지 않고 `src/lib/logger.ts`의
`logger.debug/info/warn/error`를 사용한다 (ESLint `no-console: "warn"`으로
강제됨). 프로덕션에서는 `warn` 이상만, 개발 환경에서는 `debug`부터 모두
출력한다. `logger.error`는 콘솔 출력과 별도로 항상 Sentry(`@sentry/nextjs`)
로도 전송을 시도하며, `NEXT_PUBLIC_SENTRY_DSN`이 비어 있으면 Sentry SDK가
아무 것도 하지 않으므로 계정 없이도 그대로 동작한다. 내부 구현만 교체하면
Pino 등 다른 로깅 서비스로도 전환 가능.

Sentry 초기화는 `src/instrumentation.ts`(서버/엣지, `onRequestError`로
Server Component·Route Handler·Server Action 에러까지 포착)와
`src/instrumentation-client.ts`(브라우저)에 나뉘어 있고, 실제 `Sentry.init`
호출은 `src/sentry.server.config.ts`/`src/sentry.edge.config.ts`에 있다.
`next.config.ts`는 `withSentryConfig`로 감싸져 있는데, 소스맵 업로드용
`SENTRY_ORG`/`SENTRY_PROJECT`/`SENTRY_AUTH_TOKEN`이 없으면 업로드만 조용히
건너뛰고 빌드는 정상 진행된다. 루트 레이아웃 자체가 던지는 에러는
`src/app/error.tsx`가 아니라 `src/app/global-error.tsx`가 처리하며, 이
파일은 `layout.tsx`를 대체하므로 `<html>`/`<body>`를 직접 정의하고
`globals.css`를 별도로 import한다(테마 프로바이더가 적용되지 않아 다크
모드는 반영되지 않음).

### Hydration mismatch 처리

`src/hooks/use-mounted.ts`의 `useMounted()`는 `useSyncExternalStore`로
구현되어 있으며, next-themes처럼 서버/클라이언트 초기 렌더 결과가 다를 수
있는 값을 다룰 때 `useEffect` + `setState` 대신 사용해 불필요한 렌더
연쇄를 피한다.

### 컴포넌트 기본값

기본은 Server Component이며, 상태나 이벤트 핸들러가 필요한 파일에만
`"use client"`를 명시한다. export 함수에는 한 줄 JSDoc 주석을 단다.
변수/함수명은 camelCase, 컴포넌트는 PascalCase.
