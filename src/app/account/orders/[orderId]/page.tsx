import Link from "next/link";
import { notFound } from "next/navigation";
import { Status } from "@/components/status";
import { toId } from "@/lib/filters";
import { formatDate, formatPrice } from "@/lib/format";
import { getOrder } from "@/lib/live-data";
import { requireUser } from "@/lib/session";

export default async function OrderPage({ params }: PageProps<"/account/orders/[orderId]">) {
  const user = await requireUser();
  const orderId = toId((await params).orderId);
  const order = orderId && (await getOrder(orderId, user.id)); // finds only this buyer's orders
  if (!order) notFound();

  return (
    <>
      <h1 className="page-title">Order #{order.id}</h1>
      <div className="card mb-6 space-y-2">
        <p>Product: {order.productTitle}</p>
        <p>Quantity: {order.quantity}</p>
        <p>Status: <Status value={order.status} /></p>
        <p>Total: {formatPrice(order.totalCents)}</p>
        <p>Date: {formatDate(order.createdAt)}</p>
      </div>
      <Link href="/account/orders" className="link">Back to my orders</Link>
    </>
  );
}
