# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

> **중요**: `package.json`의 `next` 버전은 `16.2.12`로, 학습 데이터에 없는 최신
> 메이저 버전이다. App Router API, 설정 규칙, 파일 컨벤션이 익숙한 Next.js와
> 다를 수 있으므로, 코드를 작성하기 전에 `node_modules/next/dist/docs/`의
> 관련 문서를 먼저 확인할 것 (AGENTS.md 참고).

## 명령어

```bash
npm run dev          # 개발 서버 (Turbopack)
npm run build         # 프로덕션 빌드
npm run start           # 빌드 결과 실행
npm run lint              # ESLint 검사
npm run typecheck           # tsc --noEmit (타입만 검사, 별도 test 러너 없음)
npm run format                # Prettier로 전체 파일 포맷
npm run format:check            # 포맷 여부만 검사 (CI용)
```

테스트 러너는 구성되어 있지 않다 (`npm run test` 없음). 커밋 전 확인은
`typecheck` + `lint` + `format:check` (+ 필요 시 `build`)로 대체한다.

`npm audit fix --force`를 실행하지 말 것 — Next.js가 내부 번들링한
postcss/sharp 취약점에 대한 제안이 Next.js를 구버전으로 다운그레이드시킨다.
Next.js 자체 업데이트로만 해결한다.

## 아키텍처

새 프로젝트를 시작할 때 반복 셋업(라우팅, 다크 모드, 폼 필드, 에러/404 경계,
컴포넌트 카탈로그, API Route 예제)을 미리 끝내둔 Next.js 스타터킷이다. 스택:
Next.js 16 (App Router, Turbopack) · TypeScript strict · Tailwind CSS v4
(CSS-first, `tailwind.config` 파일 없음) · shadcn/ui (`base-nova` 프리셋, Base UI
기반) · next-themes.

### 디렉터리는 루트 배치

`src/` 없이 `app/`, `components/`, `lib/`, `hooks/`, `config/`가 루트에 바로
있다. `tsconfig.json`의 `paths`는 `@/* → ./*`. `next.config.ts`는 `turbopack.root`를
`__dirname`으로 고정하는데, 상위 디렉터리(`claude-nextjs-starterkit/`)에도
`package-lock.json`이 있어 Turbopack이 워크스페이스 루트를 잘못 추정하는 것을
막기 위함이다 — 이 설정을 지우지 말 것.

### Provider 계층 (`app/layout.tsx` → `app/providers.tsx`)

`RootLayout`이 헤더/본문/푸터/`Toaster`(sonner) 골격을 잡고, `Providers`는
`ThemeProvider`(next-themes) → `TooltipProvider` 순으로 중첩한다. 새 전역
컨텍스트가 필요하면 `providers.tsx`에 추가한다.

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
prop**을 사용한다 (예: `<SheetTrigger render={<Button />}>`).
`components.json`이 별칭(`@/components`, `@/lib`, `@/ui`, `@/hooks`)을 정의한다.

**`Button`에 `render`로 링크를 씌우지 말 것.** `<Button render={<Link href="/" />}>`
처럼 쓰면 `nativeButton` 관련 콘솔 오류가 발생한다 (`Button`은 기본적으로
`nativeButton={true}`를 기대하는데 `<a>`는 네이티브 버튼이 아니기 때문). Base UI
공식 문서도 링크를 `Button`의 `render`로 감싸는 것을 권장하지 않는다 — 버튼처럼
보이는 링크가 필요하면 `buttonVariants`(from `@/components/ui/button`)를 `Link`에
직접 적용한다: `<Link href="/" className={cn(buttonVariants({ size: "lg" }))}>`.
반대로 `SheetTrigger`/`SheetClose`/`DialogTrigger` 같은 트리거·클로즈 프리미티브는
`nativeButton` 제약이 없으므로 `render`로 `Button`이나 `Link`를 그대로 씌워도 된다.

### 설정 단일 소스

`config/site.ts`의 `siteConfig`가 사이트명, 설명, 헤더/푸터 네비게이션
(`nav`), 외부 링크의 단일 소스다. `layout.tsx`의 metadata와
`site-header.tsx`/`site-footer.tsx`가 모두 이 값을 참조한다.

### 로깅

`console.log`를 직접 쓰지 않고 `lib/logger.ts`의 `logger.debug/info/warn/error`를
사용한다 (ESLint `no-console: "warn"`으로 강제됨, `eslint.config.mjs`). 프로덕션에서는
`warn` 이상만, 개발 환경에서는 `debug`부터 모두 출력한다. `logger.ts` 내부에서만
`eslint-disable-next-line no-console`로 예외 처리되어 있다.

### Hydration mismatch 처리

`hooks/use-mounted.ts`의 `useMounted()`는 `useSyncExternalStore`로 구현되어
있으며, next-themes처럼 서버/클라이언트 초기 렌더 결과가 다를 수 있는 값을
다룰 때 `useEffect` + `setState` 대신 사용해 불필요한 렌더 연쇄를 피한다.

### 데모/제거 가능 코드

아래 경로는 스타터킷 데모용이며, 실제 프로젝트로 전환할 때 삭제 대상이다
(삭제 시 `config/site.ts`의 `nav` 배열에서 해당 링크도 함께 제거):

- `app/components/page.tsx` — shadcn 컴포넌트 쇼케이스
- `app/api-demo/` — 데이터 페칭 예제 (Route Handler 호출 + `loading.tsx` 스트리밍 예시)
- `app/api/hello/route.ts` — 예제 Route Handler

### 컴포넌트 기본값

기본은 Server Component이며, 상태나 이벤트 핸들러가 필요한 파일에만
`"use client"`를 명시한다. export 함수에는 한 줄 JSDoc 주석을 단다.
변수/함수명은 camelCase, 컴포넌트는 PascalCase.

## 트러블슈팅

### `localhost:3000`이 응답 없이 멈출 때 (브라우저가 계속 로딩만 됨)

Turbopack 개발 서버 프로세스를 `taskkill /F`(강제 종료)로 죽이면 영속 캐시
(`.next/dev/cache/turbopack/`)가 정상적으로 flush되지 못하고 손상될 수 있다.
손상된 캐시로 재시작하면 서버가 복구를 시도하며 CPU만 계속 소모하고 요청에
응답을 영영 보내지 않는 상태에 빠진다.

- 개발 서버는 되도록 실행한 터미널에서 `Ctrl+C`로 정상 종료한다. 강제 종료
  (`taskkill /F`)는 꼭 필요할 때만 사용한다.
- 이미 응답이 없는 상태라면 캐시를 지우고 재시작하면 대부분 해결된다:
  `rm -rf .next && npm run dev`.

### `Port 3000 is in use ... Another next dev server is already running`

이미 같은 프로젝트의 dev 서버가 다른 터미널이나 백그라운드에서 떠 있다는
뜻이다. 에러가 아니라 안내 메시지이며, 새로 실행한 인스턴스는 자동으로
종료되고 기존 3000번 서버가 그대로 쓰인다 — 새 서버를 또 띄우지 말고 기존
포트(3000)를 그대로 사용할 것. 기존 서버를 찾을 수 없거나(백그라운드로 남아
터미널이 없는 경우) 종료하고 싶다면 메시지에 안내된 PID로 직접 종료한다:
`taskkill /PID <PID> /F`.

## Next.js 16 주의사항

이 스타터킷의 `next` 버전(`16.2.12`)은 학습 데이터에 없을 수 있는 최신 메이저
버전이다. 새 API를 쓰기 전에는 `node_modules/next/dist/docs/`의 관련 문서를
먼저 확인할 것. 특히:

- `middleware` 파일 컨벤션은 **`proxy`**로 이름이 바뀌었다
  (`export function middleware` → `export function proxy`).
- `error.tsx`는 `reset` 대신 **`unstable_retry`** prop을 우선 사용한다
  (재fetch 후 재렌더링; `reset`은 재fetch 없이 상태만 초기화). `app/error.tsx`가
  실제 사용 예시다.
- `next lint` 명령이 제거되어 ESLint CLI(`eslint`)를 직접 사용한다.
- Turbopack이 `next dev`/`next build`에서 기본값이라 `--turbopack` 플래그가
  필요 없다.
