@AGENTS.md

## 아키텍처

새 프로젝트를 시작할 때 반복 셋업(라우팅, 다크 모드, 폼 필드, 에러/404 경계,
컴포넌트 카탈로그, API Route 예제)을 미리 끝내둔 Next.js 스타터킷이다. 스택:
Next.js 16 (App Router, Turbopack) · TypeScript strict · Tailwind CSS v4
(CSS-first, `tailwind.config` 파일 없음) · shadcn/ui (`base-nova` 프리셋, Base UI
기반) · next-themes.

### 디렉터리는 루트 배치

`src/` 없이 `app/`, `components/`, `lib/`, `hooks/`, `config/`가 루트에 바로
있다. `tsconfig.json`의 `paths`는 `@/* → ./*`.

### Provider 계층 (`app/layout.tsx` → `app/providers.tsx`)

`RootLayout`이 `Providers`로 전체를 감싸고, `Providers`는 `ThemeProvider`
(next-themes) → `TooltipProvider` 순으로 중첩한다. 새 전역 컨텍스트가 필요하면
이 파일에 추가한다.

### 스타일링 — 토큰이 CSS에 있지 config에 없다

`tailwind.config.*` 파일이 존재하지 않는다. 모든 디자인 토큰(색상, radius,
사이드바/차트 색상 등)은 `app/globals.css`의 `@theme inline` 블록과
`:root`/`.dark`의 CSS 커스텀 프로퍼티(oklch)로 정의된다. 새 색상·폰트를
추가하거나 다크 모드 값을 바꾸려면 이 파일을 직접 수정해야 한다 — JS/TS
설정 파일을 찾지 말 것.

### shadcn/ui 컴포넌트 — Base UI의 `render` prop

`components/ui/`의 컴포넌트는 `npx shadcn@latest add [name]`으로 생성된
것이므로, 직접 대폭 수정하기보다 CLI로 재설치하는 편이 낫다. `base-nova`
프리셋은 `@base-ui/react`를 기반으로 하며, Radix의 `asChild` 대신 **`render`
prop**을 사용한다 (예: `<Button render={<Link href="/" />}>`).
`components.json`이 별칭(`@/components`, `@/lib`, `@/ui`, `@/hooks`)을 정의한다.

### 설정 단일 소스

`config/site.ts`의 `siteConfig`가 사이트명, 설명, 헤더/푸터 네비게이션
(`nav`), 외부 링크의 단일 소스다. `layout.tsx`의 metadata와
`site-header.tsx`/`site-footer.tsx`가 모두 이 값을 참조한다.

### 로깅

`console.log`를 직접 쓰지 않고 `lib/logger.ts`의 `logger.debug/info/warn/error`를
사용한다 (ESLint `no-console: "warn"`으로 강제됨). 프로덕션에서는 `warn` 이상만,
개발 환경에서는 `debug`부터 모두 출력한다.

### Hydration mismatch 처리

`hooks/use-mounted.ts`의 `useMounted()`는 `useSyncExternalStore`로 구현되어
있으며, next-themes처럼 서버/클라이언트 초기 렌더 결과가 다를 수 있는 값을
다룰 때 `useEffect` + `setState` 대신 사용해 불필요한 렌더 연쇄를 피한다.

### 데모/제거 가능 코드

아래 경로는 스타터킷 데모용이며, 실제 프로젝트로 전환할 때 삭제 대상이다
(삭제 시 `config/site.ts`의 `nav` 배열에서 해당 링크도 함께 제거):

- `app/components/page.tsx` — shadcn 컴포넌트 쇼케이스
- `app/api-demo/` — 데이터 페칭 예제
- `app/api/hello/route.ts` — 예제 Route Handler

### 컴포넌트 기본값

기본은 Server Component이며, 상태나 이벤트 핸들러가 필요한 파일에만
`"use client"`를 명시한다. export 함수에는 한 줄 JSDoc 주석을 단다.
변수/함수명은 camelCase, 컴포넌트는 PascalCase.
