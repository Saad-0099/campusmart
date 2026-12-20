import { ActionForm } from "@/components/action-form";
import { Stats } from "@/components/stats";
import { formatPrice } from "@/lib/format";
import { getVendorStats } from "@/lib/live-data";
import { getCurrentVendor } from "@/lib/session";
import { updateProfile } from "./actions";

export default async function DashboardPage() {
  const vendor = await getCurrentVendor();
  const stats = await getVendorStats(vendor.id);

  return (
    <>
      <h1 className="page-title">{vendor.name}: sales dashboard</h1>
      {vendor.status !== "approved" && (
        <p className="card mb-6">Your shop is {vendor.status}. Buyers can see your products after an admin approves it.</p>
      )}
      <Stats items={[
        { label: "Products", value: stats.productCount },
        { label: "Orders", value: stats.orderCount },
        { label: "Sales", value: formatPrice(stats.salesCents) },
      ]} />

      <section className="card mt-6 max-w-lg">
        <h2 className="mb-4 font-semibold">Shop profile</h2>
        <ActionForm action={updateProfile}>
          <label className="block">
            Shop name
            <input name="name" required minLength={3} maxLength={50} defaultValue={vendor.name} className="input" />
          </label>
          <label className="block">
            Description
            <textarea name="description" required minLength={10} maxLength={500} rows={3} defaultValue={vendor.description} className="input" />
          </label>
          <button className="btn">Save profile</button>
        </ActionForm>
      </section>
    </>
  );
}
