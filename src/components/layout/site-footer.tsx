import { siteConfig } from "@/config/site";

/**
 * 페이지 하단 사이트 푸터.
 * cacheComponents 환경에서는 Server Component가 `new Date()`를 직접 읽으면 프리렌더가
 * 실패하므로, 연도 대신 정적인 공급자 정보만 표시합니다.
 */
export function SiteFooter() {
  const { companyName, email } = siteConfig.issuer;

  return (
    <footer className="border-t">
      <div className="text-muted-foreground mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm sm:flex-row">
        <p>&copy; {companyName}</p>
        <a href={`mailto:${email}`} className="hover:text-foreground transition-colors">
          {email}
        </a>
      </div>
    </footer>
  );
}
