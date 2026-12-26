import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

import { siteConfig } from "@/config/site";
import { Providers } from "./providers";
import "./globals.css";

/**
 * Pretendard 웹 폰트 (P2-7). PDF용 원본 TTF(`src/assets/fonts/`)에서 KS X 1001 한글 2,350자 +
 * 라틴·문장부호만 남긴 WOFF2 서브셋이다 (굵기당 약 175KB). 서브셋에 없는 음절(똠·뷁 등)은
 * fallback의 시스템 한글 폰트로 표시된다. 재생성 방법은 `src/app/fonts/README.md` 참고.
 * 정적 Regular·Bold만 있으므로 font-medium(500)은 400, font-semibold(600)는 700으로 표시된다.
 */
const pretendard = localFont({
  src: [
    { path: "./fonts/Pretendard-Regular.subset.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Pretendard-Bold.subset.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pretendard",
  display: "swap",
  fallback: ["Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

/**
 * 앱 전체를 감싸는 루트 레이아웃. html/body와 Provider만 둡니다.
 * 헤더·푸터는 `(site)` 라우트 그룹 레이아웃이 담당하므로 견적서 화면(`/q/*`)에는 노출되지 않습니다.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${pretendard.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
