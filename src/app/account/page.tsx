import { Stats } from "@/components/stats";
import { getOrdersByBuyer } from "@/lib/live-data";
import { requireUser } from "@/lib/session";

export default async function AccountPage() {
  const user = await requireUser();
  const orders = await getOrdersByBuyer(user.id);
  const active = orders.filter((order) => order.status === "reserved" || order.status === "confirmed");

  return (
    <>
      <h1 className="page-title">Hello, {user.name}</h1>
      <Stats items={[
        { label: "All orders", value: orders.length },
        { label: "Active orders", value: active.length },
      ]} />
    </>
  );
}
