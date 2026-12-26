import "server-only";
import { z } from "zod";

/**
 * 서버에서 읽는 환경변수 스키마 (Notion·공유 URL).
 * `LOG_LEVEL`은 클라이언트에서도 쓰는 logger가 직접 검증하므로 여기에 두지 않습니다 (`src/lib/logger.ts`).
 * Notion 변수는 NEXT_PUBLIC_ 접두사가 없어 브라우저 번들에 포함되지 않습니다.
 * NEXT_PUBLIC_SITE_URL은 공개 값이며, 공유 URL 조합을 위해 끝의 `/`를 제거해 정규화합니다.
 */
const serverEnvSchema = z.object({
  NOTION_API_KEY: z.string().min(1),
  NOTION_QUOTES_DB_ID: z.string().min(1),
  NOTION_ITEMS_DB_ID: z.string().min(1),
  // z.httpUrl()은 호스트에 점(도메인)을 요구해 http://localhost:3000을 거부하므로 프로토콜만 제한한다.
  NEXT_PUBLIC_SITE_URL: z
    .url({ protocol: /^https?$/ })
    .transform((url) => url.replace(/\/+$/, "")),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

/**
 * 검증된 서버 환경변수를 반환합니다.
 * 모듈 로드 시점이 아니라 첫 호출 시점에 검증하므로, Notion을 쓰지 않는 페이지의 빌드는 막지 않습니다.
 * 누락·형식 오류가 있으면 변수 이름을 담은 에러를 던집니다 (값은 노출하지 않음).
 */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;

  const result = serverEnvSchema.safeParse(process.env);
  if (!result.success) {
    const invalidKeys = result.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ");
    throw new Error(`환경변수 설정 오류: ${invalidKeys}`);
  }

  cachedEnv = result.data;
  return cachedEnv;
}
