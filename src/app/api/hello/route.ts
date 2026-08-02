import { NextResponse } from "next/server";

import { logger } from "@/lib/logger";

/** 데모용 인사말 데이터. 실제 프로젝트에서는 DB/외부 API 호출로 교체하세요. */
const greetings = [
  "Next.js 스타터킷에 오신 것을 환영합니다!",
  "TanStack Query가 이 데이터를 캐싱하고 있습니다.",
  "이 라우트는 src/app/api/hello/route.ts에 있습니다.",
];

/** `/query-demo` 페이지가 TanStack Query로 호출하는 예제 GET 엔드포인트. */
export async function GET() {
  logger.info("GET /api/hello");

  // 실제 네트워크 호출처럼 로딩 상태(Skeleton)를 확인할 수 있도록 약간의 지연을 둡니다.
  await new Promise((resolve) => setTimeout(resolve, 600));

  const message = greetings[Math.floor(Math.random() * greetings.length)];

  return NextResponse.json({
    message,
    timestamp: new Date().toISOString(),
  });
}
