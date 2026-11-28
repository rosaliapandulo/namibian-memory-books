// Minimal production error log: one JSON line per error, with the route, message and time.
// Goes to the console only, so the host's log viewer can search it. Never throws, never logs secrets
// or query strings.

function routeOf(route: string | undefined): string {
  if (!route) return "unknown";
  try {
    return new URL(route, "http://local.invalid").pathname;
  } catch {
    return "unknown";
  }
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error) ?? String(error);
  } catch {
    return String(error);
  }
}

export function formatServerError(route: string | undefined, error: unknown, now: Date = new Date()): string {
  return JSON.stringify({ level: "error", route: routeOf(route), message: messageOf(error).slice(0, 500), time: now.toISOString() });
}

export function logServerError(route: string | undefined, error: unknown): void {
  try {
    console.error(formatServerError(route, error));
  } catch {
    // logging must never break a request
  }
}
