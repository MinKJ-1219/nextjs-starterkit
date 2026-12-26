import * as Sentry from "@sentry/nextjs";

/**
 * 로그 심각도 레벨. 숫자가 낮을수록 상세한 로그입니다.
 */
type LogLevel = "debug" | "info" | "warn" | "error";

const levelWeight: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/** 문자열이 유효한 로그 레벨인지 확인합니다. */
function isLogLevel(value: string | undefined): value is LogLevel {
  return value !== undefined && Object.hasOwn(levelWeight, value);
}

/**
 * 출력 기준 레벨. 기본은 프로덕션 warn, 개발 debug이며 서버 환경변수 `LOG_LEVEL`로 바꿀 수 있습니다.
 * 프로덕션에서 열람·다운로드 KPI 로그(`quote.view`·`quote.download`)를 남기려면 `LOG_LEVEL=info`로 설정합니다 (P4-2).
 * logger는 클라이언트(error.tsx)에서도 쓰므로 server-only인 `env.ts`가 아니라 여기서 직접 검증합니다.
 * 브라우저 번들에는 `LOG_LEVEL`이 없어 기본값이 적용됩니다.
 */
const envLevel = process.env.LOG_LEVEL;
const minLevel: LogLevel = isLogLevel(envLevel)
  ? envLevel
  : process.env.NODE_ENV === "production"
    ? "warn"
    : "debug";

/** 지정한 레벨이 현재 출력 기준(minLevel) 이상인지 판단합니다. */
function shouldLog(level: LogLevel): boolean {
  return levelWeight[level] >= levelWeight[minLevel];
}

/** error 레벨 로그를 Sentry로 전송합니다. DSN 미설정 시 Sentry SDK 자체가 아무 것도 하지 않습니다. */
function reportToSentry(message: string, meta?: unknown): void {
  if (meta instanceof Error) {
    Sentry.captureException(meta, { extra: { message } });
  } else {
    Sentry.captureMessage(message, { level: "error", extra: { meta } });
  }
}

/** 콘솔에 타임스탬프와 레벨 태그를 붙여 기록합니다. */
function write(
  level: LogLevel,
  message: string,
  meta?: unknown,
  reportsToSentry = true
): void {
  if (level === "error" && reportsToSentry) reportToSentry(message, meta);
  if (!shouldLog(level)) return;

  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  const consoleMethod = level === "debug" ? "log" : level;

  if (meta !== undefined) {
    // eslint-disable-next-line no-console -- logger 내부에서만 console을 직접 사용합니다.
    console[consoleMethod](prefix, message, meta);
  } else {
    // eslint-disable-next-line no-console -- logger 내부에서만 console을 직접 사용합니다.
    console[consoleMethod](prefix, message);
  }
}

/**
 * 프로젝트 전역에서 `console.log` 대신 사용하는 얇은 로깅 유틸리티.
 * error 레벨은 Sentry로도 전송됩니다(`NEXT_PUBLIC_SENTRY_DSN` 설정 시). meta는
 * Sentry `extra`로 그대로 첨부되니 이메일·비밀번호 등 개인정보는 넣지 말 것.
 * Pino 등 다른 서비스로 바꾸려면 이 파일의 내부 구현만 교체하면 됩니다.
 */
export const logger = {
  debug: (message: string, meta?: unknown) => write("debug", message, meta),
  info: (message: string, meta?: unknown) => write("info", message, meta),
  warn: (message: string, meta?: unknown) => write("warn", message, meta),
  /**
   * meta가 이미 서버에서 Sentry로 보고된 에러(예: `error.digest`가 있는
   * 라우트 세그먼트 에러)라면 `reportsToSentry: false`로 중복 전송을 막을 것.
   */
  error: (message: string, meta?: unknown, options?: { reportsToSentry?: boolean }) =>
    write("error", message, meta, options?.reportsToSentry ?? true),
};
