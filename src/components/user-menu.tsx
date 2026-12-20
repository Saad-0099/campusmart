"use client"; // personal content inside a static header

import Link from "next/link";
import { logout } from "@/app/(auth)/actions";
import { homePages } from "@/lib/home-pages";
import { useMe } from "@/lib/use-me";

export function UserMenu() {
  const { data: me } = useMe();

  async function handleLogout() {
    await logout();
    window.location.reload(); // full reload, so no private page stays in memory
  }

  return (
    <div className="flex min-h-11 items-center gap-4 text-sm">
      {me?.user && (
        <>
          <Link href={homePages[me.user.role]} className="link font-semibold">{me.user.name}</Link>
          <button type="button" onClick={handleLogout} className="cursor-pointer text-muted hover:text-accent">Log out</button>
        </>
      )}
      {me && !me.user && <Link href="/login" className="btn px-4 py-2">Log in</Link>}
    </div>
  );
}
