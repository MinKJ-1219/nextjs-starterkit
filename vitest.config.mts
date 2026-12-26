import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Vitest 설정 (P0-5).
 * 대상은 `src/lib/quote/*`의 순수 함수뿐이라 jsdom·React 플러그인 없이 node 환경에서 실행한다.
 * `server-only`를 import하는 모듈(Notion 연동 등)은 테스트하지 않는다.
 */
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
