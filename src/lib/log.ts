// Structured logs: one line of JSON each, so a hosting dashboard can search and filter them
export function log(level: "info" | "warn" | "error", message: string, fields: object = {}) {
  console[level](JSON.stringify({ level, message, ...fields }));
}

// Wraps an API route and logs its status and duration
export function withLogging<Rest extends unknown[]>(
  handler: (request: Request, ...rest: Rest) => Promise<Response>,
) {
  return async (request: Request, ...rest: Rest) => {
    const start = performance.now();
    const response = await handler(request, ...rest);
    log("info", "request", {
      method: request.method,
      path: new URL(request.url).pathname,
      status: response.status,
      durationMs: Math.round(performance.now() - start),
    });
    return response;
  };
}
