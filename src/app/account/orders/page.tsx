import Link from "next/link";
import { DataTable } from "@/components/data-table";
import { Status } from "@/components/status";
import { formatDate, formatPrice } from "@/lib/format";
import { getOrdersByBuyer } from "@/lib/live-data";
import { requireUser } from "@/lib/session";

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await getOrdersByBuyer(user.id);

  return (
    <>
      <h1 className="page-title">My orders</h1>
      <DataTable
        headings={["Order", "Product", "Status", "Total", "Date"]}
        rows={orders.map((order) => [
          <Link key="link" href={`/account/orders/${order.id}`} className="link">#{order.id}</Link>,
          order.productTitle,
          <Status key="status" value={order.status} />,
          formatPrice(order.totalCents),
          formatDate(order.createdAt),
        ])}
      />
    </>
  );
}
