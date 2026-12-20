"use client";

import { useEffect } from "react";
import { TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";

/**
 * App Router 라우트 세그먼트 에러 바운더리.
 * 렌더링 중 예외가 발생하면 Next.js가 이 컴포넌트를 대신 보여줍니다.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // digest가 있으면 서버에서 발생한 에러로, instrumentation.ts의 onRequestError가
    // 이미 Sentry에 보고했으므로 중복 전송을 막는다.
    logger.error("route segment error", error, { reportsToSentry: !error.digest });
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <TriangleAlertIcon className="text-destructive size-10" />
      <h1 className="text-2xl font-semibold">문제가 발생했습니다</h1>
      {/* 원인(Notion 원본 메시지·누락 필드명)은 노출하지 않고 Sentry에서만 확인한다 (PRD §7.4) */}
      <p className="text-muted-foreground">잠시 후 다시 시도해 주세요.</p>
      <Button onClick={() => reset()}>다시 시도</Button>
    </div>
  );
}
