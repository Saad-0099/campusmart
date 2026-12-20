import { revalidateTag } from "next/cache";
import { z } from "zod";
import { apiError } from "@/lib/api-error";
import { withLogging } from "@/lib/log";

const bodySchema = z.object({ tag: z.string().min(1).max(100) });

// POST /api/revalidate with the header x-revalidate-secret and the body { "tag": "products" }
export const POST = withLogging(async (request) => {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return apiError(401, "Wrong or missing secret");
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return apiError(400, 'Send a body like { "tag": "products" }');

  revalidateTag(body.data.tag, { expire: 0 }); // the next visitor gets new data
  return Response.json({ revalidated: body.data.tag });
});
