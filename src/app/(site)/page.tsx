import { FileTextIcon, LinkIcon, FileDownIcon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    title: "Notion에서 작성",
    description:
      "견적서와 품목을 Notion 데이터베이스에 입력하면 그대로 웹 견적서가 됩니다.",
    icon: FileTextIcon,
  },
  {
    title: "링크 하나로 공유",
    description: "클라이언트는 로그인 없이 모바일·데스크톱에서 견적서를 열람합니다.",
    icon: LinkIcon,
  },
  {
    title: "한글 PDF 다운로드",
    description: "버튼 한 번으로 한글이 깨지지 않는 PDF를 내려받을 수 있습니다.",
    icon: FileDownIcon,
  },
] as const;

/** 서비스 소개 랜딩 페이지. 견적서 열람은 공유 링크(`/q/[token]`)로만 가능합니다. */
export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-4 py-16 text-center sm:py-24">
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
          {siteConfig.name}
        </h1>
        <p className="text-muted-foreground max-w-xl text-base text-balance sm:text-lg">
          {siteConfig.description}
        </p>
      </section>

      <section className="mx-auto grid w-full max-w-5xl gap-4 px-4 pb-16 sm:grid-cols-3 sm:pb-24">
        {features.map(({ title, description, icon: Icon }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="text-muted-foreground mb-2 size-5" aria-hidden />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>
    </div>
  );
}
