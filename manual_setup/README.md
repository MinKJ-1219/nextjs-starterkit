# manual_setup

새 프로젝트를 빠르게 시작할 수 있도록 반복 셋업(라우팅, 다크 모드, 에러/404
경계, 컴포넌트 카탈로그, API Route 예제)을 미리 끝내둔 Next.js 스타터킷입니다.

## 스택

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- TypeScript (strict)
- Tailwind CSS v4 (CSS-first, `tailwind.config` 파일 없음)
- [shadcn/ui](https://ui.shadcn.com) (`base-nova` 프리셋, Base UI 기반)
- [lucide-react](https://lucide.dev)
- [next-themes](https://github.com/pacocoursey/next-themes) (다크 모드)

## 명령어

```bash
npm run dev          # 개발 서버 (Turbopack)
npm run build         # 프로덕션 빌드
npm run start           # 빌드 결과 실행
npm run lint              # ESLint 검사
npm run typecheck           # tsc --noEmit
npm run format                # Prettier로 전체 파일 포맷
npm run format:check            # 포맷 여부만 검사 (CI용)
```

테스트 러너는 구성되어 있지 않습니다. 커밋 전 확인은 `typecheck` + `lint` +
`format:check` + `build`로 대체합니다.

> `npm audit fix --force`를 실행하지 마세요 — Next.js가 내부 번들링한
> postcss/sharp 취약점에 대한 제안이 Next.js를 구버전으로 다운그레이드시킵니다.
> Next.js 자체 업데이트로만 해결하세요.

## 디렉터리 구조

```
app/                루트 배치 App Router (src/ 미사용)
  layout.tsx         Provider + 헤더/푸터 골격
  providers.tsx       next-themes, TooltipProvider
  page.tsx              랜딩
  error.tsx               라우트 세그먼트 에러 경계
  not-found.tsx              전역 404
  loading.tsx                  전역 로딩 폴백
  components/page.tsx            shadcn 컴포넌트 쇼케이스 (데모)
  api-demo/                        데이터 페칭 예제 (데모)
  api/hello/route.ts                 예제 Route Handler (데모)
components/
  layout/               site-header, site-footer
  theme-toggle.tsx        라이트/다크/시스템 전환
  ui/                       shadcn 생성 컴포넌트
config/site.ts          사이트명/설명/네비게이션 단일 소스
hooks/use-mounted.ts   hydration mismatch 방지용 훅
lib/
  utils.ts               cn() 클래스 병합 유틸
  logger.ts                 console.log 대체 로깅 유틸
```

## 실제 프로젝트로 전환할 때

아래 데모 경로는 스타터킷 참고용이며, 실 프로젝트에서는 삭제해도 됩니다.
삭제 시 `config/site.ts`의 `nav` 배열에서 해당 링크도 함께 제거하세요.

- `app/components/` — shadcn 컴포넌트 쇼케이스
- `app/api-demo/` — 데이터 페칭 예제 페이지
- `app/api/hello/` — 예제 Route Handler

## 트러블슈팅

### `localhost:3000`이 응답 없이 멈출 때 (브라우저가 계속 로딩만 됨)

Turbopack 개발 서버 프로세스를 `taskkill /F`(강제 종료)로 죽이면 영속 캐시
(`.next/dev/cache/turbopack/`)가 정상적으로 flush되지 못하고 손상될 수
있습니다. 손상된 캐시로 재시작하면 서버가 복구를 시도하며 CPU만 계속
소모하고 요청에 응답을 영영 보내지 않는 상태에 빠집니다.

- 개발 서버는 되도록 실행한 터미널에서 `Ctrl+C`로 정상 종료하세요. 강제
  종료(`taskkill /F`)는 꼭 필요할 때만 사용하세요.
- 이미 응답이 없는 상태라면 캐시를 지우고 재시작하면 대부분 해결됩니다.

  ```bash
  rm -rf .next
  npm run dev
  ```

### `Port 3000 is in use ... Another next dev server is already running`

이미 같은 프로젝트의 dev 서버가 다른 터미널이나 백그라운드에서 떠 있다는
뜻입니다. 에러가 아니라 안내 메시지이며, 새로 실행한 인스턴스는 자동으로
종료되고 기존 3000번 서버가 그대로 쓰입니다.

기존 서버를 찾을 수 없거나(예: 백그라운드로 남아 터미널이 없는 경우) 종료하고
싶다면 메시지에 안내된 PID로 직접 종료하세요.

```powershell
taskkill /PID <PID> /F
```

## Next.js 16 주의사항

이 스타터킷의 `next` 버전(`^16.2.12`)은 학습 데이터에 없을 수 있는 최신 메이저
버전입니다. 새 API를 쓰기 전에는 `node_modules/next/dist/docs/`의 관련 문서를
먼저 확인하세요. 특히:

- `middleware` 파일 컨벤션은 **`proxy`** 로 이름이 바뀌었습니다
  (`export function middleware` → `export function proxy`).
- `error.tsx`는 `reset` 대신 **`unstable_retry`** prop을 우선 사용합니다
  (재fetch 후 재렌더링; `reset`은 재fetch 없이 상태만 초기화).
- `next lint` 명령이 제거되어 ESLint CLI(`eslint`)를 직접 사용합니다.
- Turbopack이 `next dev`/`next build`에서 기본값이라 `--turbopack` 플래그가
  필요 없습니다.
