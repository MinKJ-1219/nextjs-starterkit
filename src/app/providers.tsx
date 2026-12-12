"use client";

import { ThemeProvider } from "next-themes";

/**
 * 앱 전역에서 쓰는 클라이언트 사이드 Provider 모음.
 * 현재는 next-themes(다크 모드)만 감쌉니다. 새 전역 컨텍스트가 필요하면 여기에 추가합니다.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}
