import type { Instrumentation } from "next";
import { log } from "@/lib/log";

// Next.js calls this for every server error (pages, Server Actions and API routes)
export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  log("error", error instanceof Error ? error.message : "Unknown error", {
    method: request.method,
    path: request.path,
    type: context.routeType,
  });
};
