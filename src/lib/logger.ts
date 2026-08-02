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

/** 프로덕션에서는 warn 이상만, 개발 환경에서는 debug부터 모두 출력합니다. */
const minLevel: LogLevel = process.env.NODE_ENV === "production" ? "warn" : "debug";

/** 지정한 레벨이 현재 출력 기준(minLevel) 이상인지 판단합니다. */
function shouldLog(level: LogLevel): boolean {
  return levelWeight[level] >= levelWeight[minLevel];
}

/** 콘솔에 타임스탬프와 레벨 태그를 붙여 기록합니다. */
function write(level: LogLevel, message: string, meta?: unknown): void {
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
 * 필요 시 Sentry, Pino 등 실제 로깅 서비스로 내부 구현만 교체하면 됩니다.
 */
export const logger = {
  debug: (message: string, meta?: unknown) => write("debug", message, meta),
  info: (message: string, meta?: unknown) => write("info", message, meta),
  warn: (message: string, meta?: unknown) => write("warn", message, meta),
  error: (message: string, meta?: unknown) => write("error", message, meta),
};
