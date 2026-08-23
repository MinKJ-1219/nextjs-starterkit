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
npm run typecheck        # tsc --noEmit (타입만 검사, 별도 test 러너 없음)
npm run format             # Prettier로 전체 파일 포맷
npm run format:check        # 포맷 여부만 검사 (CI용)
```

테스트 러너는 구성되어 있지 않다 (`npm run test` 없음). 커밋 전 확인은
`typecheck` + `lint` + `format:check`로 대체한다.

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

새 프로젝트를 시작할 때 반복 셋업(라우팅, 스타일 토큰, 다크 모드, 폼 검증,
데이터 페칭, 린트/포맷)을 미리 끝내둔 Next.js 스타터킷이다. 스택: Next.js 16
(App Router, Turbopack) · TypeScript strict · Tailwind CSS v4 (CSS-first,
`tailwind.config` 파일 없음) · shadcn/ui (`base-nova` 프리셋, Base UI 기반) ·
next-themes · react-hook-form + zod · TanStack Query.

### Provider 계층 (`src/app/layout.tsx` → `src/app/providers.tsx`)

`RootLayout`이 `Providers`로 전체를 감싸고, `Providers`는 `ThemeProvider`
(next-themes) → `QueryClientProvider` (TanStack Query, `useState`로 인스턴스당
1회만 생성) → `TooltipProvider` 순으로 중첩한다. `QueryClientProvider` 안에서
개발 환경에서만 `ReactQueryDevtools`를 렌더링한다. 새 전역 컨텍스트가
필요하면 이 파일에 추가한다.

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

최신 shadcn CLI는 react-hook-form에 종속된 옛 `Form` 컴포넌트 대신
프레임워크 독립적인 `Field` 프리미티브(`Field`, `FieldLabel`, `FieldError`
등)를 제공한다. `Controller`와 함께 쓰는 실제 예제는
`src/app/form-demo/page.tsx`에 있다.

### 데모/제거 가능 코드

아래 경로는 스타터킷 데모용이며, 실제 프로젝트로 전환할 때 삭제 대상이다
(삭제 시 `src/config/site.ts`의 `nav` 배열에서 해당 링크도 함께 제거):

- `src/app/components/page.tsx` — shadcn 컴포넌트 쇼케이스
- `src/app/form-demo/page.tsx` — react-hook-form + zod 폼 예제
- `src/app/query-demo/page.tsx` — TanStack Query 예제
- `src/app/api/hello/route.ts` — 예제 Route Handler

### 설정 단일 소스

`src/config/site.ts`의 `siteConfig`가 사이트명, 설명, 헤더/푸터 네비게이션
(`nav`), 외부 링크의 단일 소스다. `layout.tsx`의 metadata와
`site-header.tsx`/`site-footer.tsx`가 모두 이 값을 참조한다.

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
