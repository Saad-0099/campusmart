import { Stats } from "@/components/stats";
import { getPlatformStats } from "@/lib/live-data";
import { requireUser } from "@/lib/session";

export default async function AdminPage() {
  await requireUser("admin");
  const stats = await getPlatformStats();

  return (
    <>
      <h1 className="page-title">Platform overview</h1>
      <Stats items={[
        { label: "Users", value: stats.userCount },
        { label: "Vendors waiting for approval", value: stats.pendingVendors },
        { label: "Orders", value: stats.orderCount },
      ]} />
    </>
  );
}
