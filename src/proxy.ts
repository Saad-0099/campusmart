import { type NextRequest, NextResponse } from "next/server";
import { toId } from "@/lib/filters";
import { getOrder } from "@/lib/live-data";
import { findSessionUser, SESSION_COOKIE } from "@/lib/session";

// First level of protection: runs before the page.
// The second level is requireUser() inside every page and Server Action.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await findSessionUser(request.cookies.get(SESSION_COOKIE)?.value);

  if (!user) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search); // come back here after login
    return NextResponse.redirect(login);
  }

  // Wrong role, for example a buyer on /admin
  const area = pathname.split("/")[1];
  if ((area === "vendor" || area === "admin") && user.role !== area) return notFoundPage(request);

  // Someone else's order. Pages start streaming with status 200, so a real 404 must be decided here.
  const orderId = pathname.match(/^\/account\/orders\/([^/]+)$/)?.[1];
  if (orderId) {
    const id = toId(orderId);
    const order = id && (await getOrder(id, user.id));
    if (!order) return notFoundPage(request);
  }

  return NextResponse.next();
}

// This URL has no route, so Next.js shows app/not-found.tsx with status 404
function notFoundPage(request: NextRequest) {
  return NextResponse.rewrite(new URL("/page-not-found", request.url));
}

export const config = { matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*"] };
