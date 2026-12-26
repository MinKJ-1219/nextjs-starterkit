---
description: globals.css의 디자인 토큰(색상/폰트/radius)을 세 블록에 동기화해서 추가
argument-hint: [name] [light-value] [dark-value?] | --font [name] [google-font] | --radius [name] [multiplier]
allowed-tools: Read, Edit, Bash(npm run format:*), Bash(npm run build:*)
---

이 프로젝트는 Tailwind CSS v4의 CSS-first 방식을 쓰기
때문에 `tailwind.config.*` 파일이 없다. 모든 디자인 토큰은 `src/app/globals.css`
한 파일 안의 세 블록에 나뉘어 있다:

- `@theme inline` — Tailwind 유틸리티 이름 매핑 (`--color-*`, `--font-*`, `--radius-*`)
- `:root` — 라이트 모드 실제 값 (oklch)
- `.dark` — 다크 모드 실제 값 (oklch). 인쇄 시 라이트로 출력되도록 `@media screen { ... }` 안에
  들어 있으므로, 이 블록 밖으로 꺼내지 말 것

인자: `$ARGUMENTS`

먼저 인자를 파싱해서 색상 / `--font` / `--radius` 중 어느 모드인지 판단한다
(첫 인자가 `--font`나 `--radius`가 아니면 색상 모드).

## 0단계 — 중복 확인 (공통, 항상 먼저)

`globals.css`에서 같은 이름의 토큰이 이미 있는지 찾는다. 있으면 새로 추가하지
말고 "기존 값 → 새 값"을 보여준 뒤 갱신 여부를 사용자에게 물어본다.

## 색상 토큰

1. `@theme inline` 블록의 `--color-*` 목록(대략 12–41행 구간, 관련 토큰 근처)에
   `--color-<name>: var(--<name>);`을 추가한다.
2. `:root` 블록에 `--<name>: <라이트 값>;`을 추가한다.
3. `.dark` 블록에 `--<name>: <다크 값>;`을 추가한다.
4. `:root`와 `.dark`에서 토큰이 나열되는 상대 순서를 서로 맞춘다 — 지금 파일은
   두 블록이 같은 순서를 유지하고 있으므로 diff를 읽기 쉽게 그 규칙을 지킨다.
5. **다크 값이 인자로 주어지지 않았으면**, 기존 토큰들의 라이트↔다크 대응 패턴을
   근거로 값을 제안한다. 이 파일의 실제 패턴은 lightness 반전이다
   (`--primary` 0.205 ↔ 0.922, `--muted-foreground` 0.556 ↔ 0.708,
   `--destructive` 0.577 ↔ 0.704 — 유채색은 chroma도 함께 살짝 낮춘다).
   제안 값과 근거를 보여주고 **적용 전에 사용자 확인을 받는다.** 값이 이미
   주어졌다면 이 단계는 건너뛴다.

## 폰트 토큰 (`--font <name> <google-font>`)

1. `src/app/layout.tsx`에서 `next/font/google`의 기존 import 라인에 폰트를
   추가하고, `geistSans`/`geistMono` 선언과 같은 형태로
   `const <name>Font = <GoogleFont>({ variable: "--font-<name>", subsets: ["latin"] });`
   를 등록한다.
2. `<html>`의 template literal className(39행)에 `${<name>Font.variable}`을
   추가한다.
3. `globals.css`의 `@theme inline`에 `--font-<name>: var(--font-<name>);`을
   추가한다 (기존 `--font-heading: var(--font-sans);` 라인 근처).
4. `:root`/`.dark`는 건드리지 않는다 — 폰트는 테마별로 바뀌지 않는다.

## radius 토큰 (`--radius <name> <multiplier>`)

1. `@theme inline`에만 `--radius-<name>: calc(var(--radius) * <multiplier>);`를
   추가한다 (42–48행의 기존 스케일과 같은 형식, 배수 순서에 맞는 자리에 삽입).
2. `:root`의 `--radius` 기준값(0.625rem)은 변경하지 않는다.

## 마지막 단계 — 검증 (공통)

1. `npm run format` 실행 — Prettier로 정렬.
2. `npm run build` 실행 — Tailwind가 새 토큰을 실제 유틸리티로 만들어내는지 확인.
   실패하면 원인과 해결 방법을 함께 보고한다.
3. 완료 후 요약: 추가/수정된 토큰 이름, 새로 사용 가능해진 유틸리티 클래스
   (예: `bg-<name>`, `text-<name>`, `border-<name>`), 수정된 파일 목록.
