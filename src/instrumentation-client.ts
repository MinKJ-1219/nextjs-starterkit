import * as Sentry from "@sentry/nextjs";

/** 브라우저용 Sentry 초기화. DSN이 설정되지 않으면 아무 것도 하지 않습니다. */
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
  });
}

/** 라우트 전환을 Sentry 트랜잭션으로 기록합니다. */
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
