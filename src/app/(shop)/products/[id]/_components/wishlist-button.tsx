"use client"; // needs a click handler and the wishlist of the current user

import Link from "next/link";
import { useTransition } from "react";
import { useMe } from "@/lib/use-me";
import { toggleWishlist } from "../actions";

export function WishlistButton({ productId }: { productId: number }) {
  const { data: me, reload } = useMe();
  const [saving, startSaving] = useTransition();

  if (me && !me.user) {
    return <Link href={`/login?next=/products/${productId}`} className="btn-outline w-full">♡ Add to wishlist</Link>;
  }
  if (me?.user?.role !== "buyer") return null; // still loading, or a vendor or admin

  const saved = me.wishlist.includes(productId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      disabled={saving}
      onClick={() => startSaving(async () => {
        await toggleWishlist(productId);
        await reload(); // ask /api/me again
      })}
      className="btn-outline w-full"
    >
      {saved ? "♥ In your wishlist" : "♡ Add to wishlist"}
    </button>
  );
}
