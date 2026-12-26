import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "견적서",
  // 토큰 URL이 검색엔진에 색인되지 않게 합니다 (FR-06). 응답 헤더 X-Robots-Tag는 next.config.ts에서 설정.
  robots: { index: false, follow: false },
};

/** 견적서 화면 전용 최소 레이아웃. 사이트 헤더·푸터 없이 본문만 렌더링합니다. */
export default function QuoteLayout({ children }: LayoutProps<"/q/[token]">) {
  return (
    <main className="bg-muted/40 flex flex-1 flex-col print:bg-transparent">
      {children}
    </main>
  );
}
