import * as Sentry from "@sentry/nextjs";

/** Next.js 서버 인스턴스가 시작될 때 런타임에 맞는 Sentry 설정을 불러옵니다. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

/** Server Component, Route Handler, Server Action에서 발생한 에러를 Sentry로 전송합니다. */
export const onRequestError = Sentry.captureRequestError;
