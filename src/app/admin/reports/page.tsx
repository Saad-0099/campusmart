import { DataTable } from "@/components/data-table";
import { Status } from "@/components/status";
import { formatPrice } from "@/lib/format";
import { getOrdersByStatus } from "@/lib/live-data";
import { requireUser } from "@/lib/session";

export default async function AdminReportsPage() {
  await requireUser("admin");
  const rows = await getOrdersByStatus();

  return (
    <>
      <h1 className="page-title">Orders by status</h1>
      <DataTable
        headings={["Status", "Orders", "Total value"]}
        rows={rows.map((row) => [<Status key="status" value={row.status} />, row.orders, formatPrice(row.totalCents)])}
      />
    </>
  );
}
