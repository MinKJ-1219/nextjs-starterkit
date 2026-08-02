import { siteConfig } from "@/config/site";

/** 페이지 하단에 고정 표시되는 간단한 사이트 푸터. */
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="text-muted-foreground mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} {siteConfig.name}
        </p>
        <p>Next.js · TypeScript · Tailwind CSS v4 · shadcn/ui</p>
      </div>
    </footer>
  );
}
