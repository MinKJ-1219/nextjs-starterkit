import Link from "next/link";

import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/theme-toggle";

/** 서비스명과 테마 전환 버튼만 있는 사이트 헤더 (Server Component). */
export function SiteHeader() {
  return (
    <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-heading text-sm font-semibold">
          {siteConfig.name}
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
