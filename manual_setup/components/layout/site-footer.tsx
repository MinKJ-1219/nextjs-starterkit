import Link from "next/link";

import { siteConfig } from "@/config/site";

/** 사이트명, 저작권 연도, 외부 링크를 보여주는 사이트 푸터. */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="text-muted-foreground mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm sm:flex-row">
        <p>
          © {year} {siteConfig.name}
        </p>
        <Link
          href={siteConfig.links.github}
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground transition-colors"
        >
          GitHub
        </Link>
      </div>
    </footer>
  );
}
