import type { Metadata } from "next";
import { AreaLayout } from "@/components/area-layout";

export const metadata: Metadata = { title: "Admin area" };

const links = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/reports", label: "Reports" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AreaLayout title="Admin area" links={links}>{children}</AreaLayout>;
}
