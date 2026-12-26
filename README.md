# 견적서 웹 뷰어 (invoice-viewer)

Notion 데이터베이스에 견적서를 작성하면, 클라이언트는 공유받은 링크로 웹에서
견적서를 확인하고 한글 PDF로 내려받을 수 있는 서비스입니다.
요구사항과 설계는 [`docs/PRD.md`](docs/PRD.md)를 참고하세요.

## 기술 스택

| 영역       | 사용 기술                                                              |
| ---------- | ---------------------------------------------------------------------- |
| 프레임워크 | Next.js 16 (App Router, Turbopack, `cacheComponents`)                  |
| 언어       | TypeScript (strict)                                                    |
| 스타일     | Tailwind CSS v4 (CSS-first) + shadcn/ui (`base-nova`)                  |
| 데이터     | `@notionhq/client` (서버 전용) + zod 검증                              |
| PDF        | `@react-pdf/renderer` (서버 생성)                                      |
| 관측성     | Sentry + `src/lib/logger.ts`                                           |
| 품질       | ESLint(`eslint-config-next`) + Prettier(`prettier-plugin-tailwindcss`) |
| 테스트     | Vitest (`src/lib/quote/*` 순수 함수 단위 테스트)                       |

## 시작하기

```bash
npm install
cp .env.example .env.local   # Notion 키와 DB ID 입력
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
| `npm run test`         | Vitest 단위 테스트 실행        |
| `npm run format`       | Prettier로 전체 파일 포맷      |
| `npm run format:check` | 포맷 여부만 검사 (CI용)        |

커밋 전에는 `npm run typecheck && npm run lint && npm run format:check && npm run test`를 통과해야 합니다.

## 디렉터리 구조

```
src/
  app/
    layout.tsx          루트 레이아웃 (html/body, Providers)
    providers.tsx       next-themes ThemeProvider
    (site)/             헤더·푸터가 있는 일반 페이지 (랜딩)
    q/[token]/          견적서 상세·PDF (M2·M3에서 추가 예정)
    error.tsx · global-error.tsx · not-found.tsx
  components/
    layout/             site-header, site-footer
    ui/                 shadcn CLI로 생성된 컴포넌트
  config/site.ts        서비스명·공급자(issuer) 정보 단일 소스
  lib/
    env.ts              서버 환경변수 zod 검증 (server-only)
    logger.ts           console 대신 쓰는 로거 (error → Sentry)
    utils.ts            cn() 클래스 병합 유틸
  hooks/use-mounted.ts  hydration mismatch 방지 훅
```

## 진행 상황

- [x] M0. 정리와 기반 — 데모 제거, 라우트 그룹, 캐시 설정, 의존성
- [ ] M1. Notion 연동
- [ ] M2. 웹 화면
- [ ] M3. PDF
- [ ] M4. 마무리와 배포

## 참고 사항

- `npm audit fix --force`는 Next.js를 9.x로 다운그레이드시키므로 실행하지 마세요.
- 디자인 토큰은 `src/app/globals.css`에서만 관리합니다 (`tailwind.config` 없음).
