type LogLevel = "info" | "warn" | "error";

function format(level: LogLevel, message: string, payload?: unknown) {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    payload: payload ?? null
  });
}

export const logger = {
  info(message: string, payload?: unknown) {
    console.log(format("info", message, payload));
  },
  warn(message: string, payload?: unknown) {
    console.warn(format("warn", message, payload));
  },
  error(message: string, payload?: unknown) {
    console.error(format("error", message, payload));
  }
};
