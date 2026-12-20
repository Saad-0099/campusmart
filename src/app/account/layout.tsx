import type { Metadata } from "next";
import { AreaLayout } from "@/components/area-layout";

export const metadata: Metadata = { title: "My account" };

const links = [
  { href: "/account", label: "Overview", exact: true },
  { href: "/account/orders", label: "My orders" },
  { href: "/account/wishlist", label: "Wishlist" },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <AreaLayout title="My account" links={links}>{children}</AreaLayout>;
}
