import { getWishlist } from "@/lib/live-data";
import { withLogging } from "@/lib/log";
import { getUser } from "@/lib/session";
import type { Me } from "@/lib/use-me";

// GET /api/me - who is logged in? Used by the user menu and the wishlist button.
export const GET = withLogging(async () => {
  const user = await getUser();
  const wishlist = user ? await getWishlist(user.id) : [];
  const me: Me = {
    user: user ? { name: user.name, role: user.role } : null,
    wishlist: wishlist.map((product) => product.id),
  };
  return Response.json(me, { headers: { "Cache-Control": "no-store" } });
});
