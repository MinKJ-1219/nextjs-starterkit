import Link from "next/link";
import { BlocksIcon, DatabaseIcon, MoonStarIcon, PaletteIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "Tailwind CSS v4",
    description:
      "config 파일 없이 globals.css의 @theme 블록에서 디자인 토큰을 CSS-first로 관리합니다.",
    icon: PaletteIcon,
  },
  {
    title: "shadcn/ui + Base UI",
    description:
      "base-nova 프리셋과 Base UI 프리미티브로 구성된, 직접 소유하는 컴포넌트 모음입니다.",
    icon: BlocksIcon,
  },
  {
    title: "다크 모드",
    description:
      "next-themes로 라이트/다크/시스템 테마를 전환하며, 깜빡임 없이 초기 렌더를 처리합니다.",
    icon: MoonStarIcon,
  },
  {
    title: "Route Handler 예제",
    description:
      "app/api 아래 Route Handler와 이를 호출하는 데이터 페칭 패턴을 담았습니다.",
    icon: DatabaseIcon,
  },
] as const;

/** 스타터킷 소개와 데모 페이지 링크를 보여주는 랜딩 페이지. */
export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-4 py-16">
      <section className="flex flex-col items-center gap-4 text-center">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {siteConfig.name}
        </h1>
        <p className="text-muted-foreground max-w-xl text-lg">{siteConfig.description}</p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Link href="/components" className={cn(buttonVariants({ size: "lg" }))}>
            컴포넌트 둘러보기
          </Link>
          <Link
            href="/api-demo"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            API 데모 보기
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map(({ title, description, icon: Icon }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="text-muted-foreground size-5" />
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
