"use client";

import { useEffect } from "react";
import { TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";
import "./globals.css";

/**
 * 루트 레이아웃 자체에서 발생한 에러를 처리하는 최상위 에러 바운더리.
 * global-error는 layout.tsx를 대체하므로 html/body 태그를 직접 정의해야 합니다.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // digest가 있으면 서버에서 발생한 에러로, instrumentation.ts의 onRequestError가
    // 이미 Sentry에 보고했으므로 중복 전송을 막는다.
    logger.error("root layout error", error, { reportsToSentry: !error.digest });
  }, [error]);

  return (
    <html lang="ko">
      <body className="bg-background text-foreground flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-24 text-center antialiased">
        <TriangleAlertIcon className="text-destructive size-10" />
        <h1 className="text-2xl font-semibold">문제가 발생했습니다</h1>
        <p className="text-muted-foreground">
          예기치 않은 오류가 발생했습니다. 다시 시도해도 계속되면 관리자에게 문의해
          주세요.
        </p>
        <Button onClick={() => reset()}>다시 시도</Button>
      </body>
    </html>
  );
}
