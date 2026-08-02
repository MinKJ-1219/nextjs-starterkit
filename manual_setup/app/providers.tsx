"use client";

import { ThemeProvider } from "next-themes";

import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * 앱 전역에서 쓰는 클라이언트 사이드 Provider 모음.
 * next-themes(다크모드), Tooltip을 한 번에 감쌉니다.
 * 새 전역 컨텍스트가 필요하면 이 파일에 추가합니다.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeProvider>
  );
}
