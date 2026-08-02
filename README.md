# Claude Next.js Starterkit

새 웹 프로젝트를 시작할 때 반복되는 셋업(라우팅, 스타일 토큰, 다크 모드, 폼 검증, 데이터
페칭, 린트/포맷)을 미리 끝내둔 Next.js 스타터킷입니다.

## 기술 스택

| 영역        | 사용 기술                                                              |
| ----------- | ---------------------------------------------------------------------- |
| 프레임워크  | Next.js 16 (App Router, Turbopack)                                     |
| 언어        | TypeScript (strict)                                                    |
| 스타일      | Tailwind CSS v4 (CSS-first, `tailwind.config` 파일 없음)               |
| UI 컴포넌트 | shadcn/ui (`base-nova` 프리셋, [Base UI](https://base-ui.com) 기반)    |
| 아이콘      | lucide-react                                                           |
| 다크 모드   | next-themes                                                            |
| 폼          | react-hook-form + zod                                                  |
| 데이터 페칭 | TanStack Query                                                         |
| 포맷/린트   | ESLint(`eslint-config-next`) + Prettier(`prettier-plugin-tailwindcss`) |

## 시작하기

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인할 수 있습니다.

## 스크립트

| 명령                   | 설명                           |
| ---------------------- | ------------------------------ |
| `npm run dev`          | 개발 서버 실행 (Turbopack)     |
| `npm run build`        | 프로덕션 빌드                  |
| `npm run start`        | 빌드 결과 실행                 |
| `npm run lint`         | ESLint 검사                    |
| `npm run typecheck`    | `tsc --noEmit`으로 타입만 검사 |
| `npm run format`       | Prettier로 전체 파일 포맷      |
| `npm run format:check` | 포맷 여부만 검사 (CI용)        |

## 디렉터리 구조

```
src/
  app/
    layout.tsx           루트 레이아웃 (Provider, 헤더/푸터, Toaster)
    providers.tsx         next-themes + TanStack Query + TooltipProvider
    page.tsx               랜딩 페이지
    components/page.tsx    shadcn 컴포넌트 쇼케이스 — 데모, 제거 가능
    form-demo/page.tsx     react-hook-form + zod 폼 예제 — 데모, 제거 가능
    query-demo/page.tsx    TanStack Query 예제 — 데모, 제거 가능
    api/hello/route.ts     예제 Route Handler — 데모, 제거 가능
    not-found.tsx           404 페이지
    error.tsx                라우트 세그먼트 에러 바운더리
  components/
    layout/                 site-header, site-footer
    theme-toggle.tsx        다크 모드 전환 드롭다운
    ui/                     shadcn CLI로 생성된 컴포넌트 (직접 수정보다는 CLI로 재설치 권장)
  lib/
    utils.ts                shadcn의 cn() 클래스 병합 유틸
    logger.ts               console.log 대신 사용하는 로깅 유틸
    validations/contact.ts  zod 스키마 예제
  hooks/
    use-mounted.ts          hydration mismatch 방지 훅
  config/
    site.ts                 사이트명·네비게이션 등 단일 소스
```

## 실제 프로젝트로 전환하기

1. `src/app/components`, `src/app/form-demo`, `src/app/query-demo`,
   `src/app/api/hello` 디렉터리를 삭제합니다.
2. `src/config/site.ts`의 `nav` 배열에서 삭제한 페이지 링크를 제거하고,
   `name`/`description`을 프로젝트에 맞게 수정합니다.
3. `src/app/page.tsx`를 실제 랜딩 페이지로 교체합니다.
4. 쓰지 않는 shadcn 컴포넌트는 `src/components/ui`에서 지워도 됩니다.

## shadcn/ui 컴포넌트 추가

이 킷은 자주 쓰는 핵심 컴포넌트(button, card, input, label, textarea, select, field,
dialog, dropdown-menu, sheet, tabs, badge, separator, avatar, skeleton, tooltip,
sonner)만 미리 설치했습니다. 더 필요하면:

```bash
npx shadcn@latest add [컴포넌트명]
```

> 참고: 최신 shadcn CLI는 react-hook-form과 결합된 옛 `Form` 컴포넌트 대신 프레임워크에
> 종속되지 않는 `Field` 프리미티브(`Field`, `FieldLabel`, `FieldError` 등)를 제공합니다.
> `src/app/form-demo/page.tsx`에서 `Controller`와 함께 사용하는 예제를 확인하세요.

## 스타일링 (Tailwind CSS v4)

`tailwind.config.*` 파일이 없습니다. 모든 디자인 토큰은
`src/app/globals.css`의 `@theme inline` 블록과 `:root`/`.dark`의 CSS 변수로
관리됩니다. 새 색상이나 폰트를 추가하려면 이 파일을 직접 수정하세요.

## 코딩 규약

- 변수/함수명은 camelCase, 컴포넌트는 PascalCase
- export 함수에는 한 줄 JSDoc 주석
- `console.log` 대신 `src/lib/logger.ts`의 `logger.info/warn/error` 사용
- 기본은 Server Component, 상태·이벤트가 필요한 파일에만 `"use client"`

## 참고 사항

- `npm audit`에서 Next.js가 내부적으로 번들링한 `postcss`/`sharp`의 취약점이
  보고될 수 있습니다. 제안되는 `npm audit fix --force`는 Next.js를 9.x로
  다운그레이드시키므로 실행하지 마세요 — Next.js 자체 업데이트로 해결됩니다.
