"use client"; // needs usePathname to know which link is active

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; label: string; exact?: boolean };

export function NavLinks({ links }: { links: NavLink[] }) {
  // /s/book-corner shows the page /vendors/book-corner (rewrite in next.config.ts)
  const pathname = usePathname().replace(/^\/s\//, "/vendors/");

  return links.map(({ href, label, exact }) => {
    // /products is also active on /products/5, unless the link is marked "exact"
    const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`whitespace-nowrap rounded-lg px-3 py-2 transition ${
          active ? "bg-raised font-semibold text-accent" : "text-muted hover:bg-raised hover:text-ink"
        }`}
      >
        {label}
      </Link>
    );
  });
}
