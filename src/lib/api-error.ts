// Every API route returns errors in the same shape: { "error": { "status": 404, "message": "..." } }
export function apiError(status: number, message: string) {
  return Response.json({ error: { status, message } }, { status });
}
