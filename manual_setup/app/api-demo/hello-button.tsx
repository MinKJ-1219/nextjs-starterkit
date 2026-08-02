"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";

/** 클라이언트에서 /api/hello Route Handler를 호출하고 응답을 토스트로 보여주는 버튼. */
export function HelloButton() {
  const [isLoading, setIsLoading] = useState(false);

  /** /api/hello를 호출해 응답 메시지를 토스트로 표시합니다. */
  async function handleClick() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/hello");
      if (!response.ok) throw new Error(`요청 실패: ${response.status}`);

      const data: { message: string; timestamp: string } = await response.json();
      toast.success(data.message);
    } catch (error) {
      logger.error("/api/hello 호출 실패", error);
      toast.error("요청 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button onClick={handleClick} disabled={isLoading}>
      {isLoading ? "요청 중..." : "/api/hello 호출하기"}
    </Button>
  );
}
