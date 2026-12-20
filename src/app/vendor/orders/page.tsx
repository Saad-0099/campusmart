import { DataTable } from "@/components/data-table";
import { Status } from "@/components/status";
import { formatDate, formatPrice } from "@/lib/format";
import { getVendorOrders } from "@/lib/live-data";
import { nextStatuses } from "@/lib/orders";
import { getCurrentVendor } from "@/lib/session";
import { updateOrderStatus } from "./actions";

const buttonText = { confirmed: "Confirm", completed: "Complete", cancelled: "Cancel" };

export default async function VendorOrdersPage() {
  const vendor = await getCurrentVendor();
  const orders = await getVendorOrders(vendor.id);

  return (
    <>
      <h1 className="page-title">Incoming orders</h1>
      <DataTable
        headings={["Order", "Product", "Quantity", "Status", "Total", "Date", "Change status"]}
        rows={orders.map((order) => [
          `#${order.id}`, order.productTitle, order.quantity, <Status key="status" value={order.status} />,
          formatPrice(order.totalCents), formatDate(order.createdAt),
          <div key="buttons" className="flex gap-3">
            {nextStatuses(order.status).map((status) => (
              <form key={status} action={updateOrderStatus.bind(null, order.id, status)}>
                <button className="link">
                  {buttonText[status]}<span className="sr-only"> order {order.id}</span>
                </button>
              </form>
            ))}
          </div>,
        ])}
      />
    </>
  );
}
