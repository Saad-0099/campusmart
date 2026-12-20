import type { Metadata } from "next";
import { AreaLayout } from "@/components/area-layout";

export const metadata: Metadata = { title: "Vendor area" };

const links = [
  { href: "/vendor/dashboard", label: "Dashboard" },
  { href: "/vendor/products", label: "My products" },
  { href: "/vendor/orders", label: "Orders" },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return <AreaLayout title="Vendor area" links={links}>{children}</AreaLayout>;
}
