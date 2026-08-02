import { logger } from "@/lib/logger";

/** 샘플 페이로드를 JSON으로 반환하는 예제 Route Handler. */
export async function GET() {
  logger.debug("GET /api/hello 호출됨");

  return Response.json({
    message: "안녕하세요! Route Handler에서 보낸 응답입니다.",
    timestamp: new Date().toISOString(),
  });
}
