import Link from "next/link";
import { Suspense } from "react";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";

const links = [
  { href: "/", label: "Home", exact: true },
  { href: "/products", label: "Products" },
  { href: "/vendors", label: "Vendors" },
  { href: "/help", label: "Help" },
];

// children = optional extra content, for example the search box in the shop.
// On phones the order is: logo and user menu, then the links, then the search box.
export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold tracking-tight">
          Campus<span className="text-accent">Mart</span>
        </Link>
        <nav aria-label="Main" className="order-1 flex min-h-10 w-full text-sm md:order-none md:w-auto">
          {/* Suspense: on pages like /products/[id] the URL is not known at build time */}
          <Suspense>
            <NavLinks links={links} />
          </Suspense>
        </nav>
        {children && <div className="order-2 w-full md:order-none md:w-auto md:flex-1">{children}</div>}
        <div className="ml-auto"><UserMenu /></div>
      </div>
    </header>
  );
}
