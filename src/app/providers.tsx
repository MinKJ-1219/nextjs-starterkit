"use client";

import { useState } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { TooltipProvider } from "@/components/ui/tooltip";

/**
 * 앱 전역에서 쓰는 클라이언트 사이드 Provider 모음.
 * next-themes(다크모드), TanStack Query(서버 상태), Tooltip을 한 번에 감쌉니다.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  // 컴포넌트 인스턴스마다 새 QueryClient가 만들어지지 않도록 useState로 한 번만 생성합니다.
  const [queryClient] = useState(() => new QueryClient());

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
        {process.env.NODE_ENV === "development" && (
          <ReactQueryDevtools initialIsOpen={false} />
        )}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
