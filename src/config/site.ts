/**
 * 사이트 전역 설정의 단일 소스.
 * 헤더, 푸터, 루트 메타데이터가 이 값을 함께 참조합니다.
 */
export const siteConfig = {
  name: "Claude Next.js Starterkit",
  description:
    "Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui로 구성된 웹 개발 스타터킷.",
  nav: [
    { title: "홈", href: "/" },
    { title: "컴포넌트", href: "/components" },
    { title: "폼 데모", href: "/form-demo" },
    { title: "쿼리 데모", href: "/query-demo" },
  ],
  links: {
    github: "https://github.com",
  },
} as const;

/** 헤더/푸터 네비게이션에서 공유하는 항목 타입. */
export type SiteNavItem = (typeof siteConfig.nav)[number];
