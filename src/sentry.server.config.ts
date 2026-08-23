import * as Sentry from "@sentry/nextjs";

/** Node.js 런타임용 Sentry 초기화. DSN이 설정되지 않으면 아무 것도 하지 않습니다. */
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
  });
}
