import Link from "next/link";
import {
  BlocksIcon,
  MoonStarIcon,
  PaletteIcon,
  ServerIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const stack = [
  {
    title: "Next.js 16 App Router",
    description:
      "Turbopack이 기본으로 켜진 App Router 구조. 서버 컴포넌트가 기본값이며 Route Handler, 레이아웃, 로딩/에러 규약을 모두 갖췄습니다.",
    icon: ServerIcon,
  },
  {
    title: "TypeScript",
    description: "strict 모드로 설정되어 있어 타입 안정성을 처음부터 보장합니다.",
    icon: ShieldCheckIcon,
  },
  {
    title: "Tailwind CSS v4",
    description:
      "tailwind.config 파일 없이 globals.css의 @theme만으로 디자인 토큰을 관리하는 CSS-first 구성입니다.",
    icon: PaletteIcon,
  },
  {
    title: "shadcn/ui",
    description:
      "복사해서 쓰는 컴포넌트 방식. Base UI 기반의 접근성 높은 프리미티브 위에 구축되었습니다.",
    icon: BlocksIcon,
  },
  {
    title: "다크 모드",
    description:
      "next-themes로 라이트/다크/시스템 테마를 전환하고 새로고침 후에도 유지합니다.",
    icon: MoonStarIcon,
  },
  {
    title: "폼 · 데이터 페칭",
    description:
      "react-hook-form + zod로 검증하는 폼과 TanStack Query 데이터 페칭 예제를 포함합니다.",
    icon: SparklesIcon,
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-4 py-24 text-center">
        <Badge variant="secondary">Next.js 스타터킷</Badge>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          웹 개발을 빠르게 시작하는 Next.js 스타터킷
        </h1>
        <p className="text-muted-foreground max-w-xl text-lg text-balance">
          라우팅, 스타일 토큰, 다크 모드, 폼 검증, 데이터 페칭까지 반복되는 셋업을 미리
          끝내두었습니다. 데모 페이지를 지우고 바로 실제 프로젝트로 이어가세요.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button render={<Link href="/components" />}>컴포넌트 둘러보기</Button>
          <Button variant="outline" render={<Link href="/form-demo" />}>
            폼 데모 보기
          </Button>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-5xl gap-4 px-4 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {stack.map(({ title, description, icon: Icon }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="text-muted-foreground mb-2 size-5" />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>
    </div>
  );
}
