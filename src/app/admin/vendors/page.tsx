import { DataTable } from "@/components/data-table";
import { Status } from "@/components/status";
import { getAllVendors } from "@/lib/live-data";
import { requireUser } from "@/lib/session";
import { setVendorStatus } from "./actions";

export default async function AdminVendorsPage() {
  await requireUser("admin");
  const vendors = await getAllVendors();

  return (
    <>
      <h1 className="page-title">Manage vendors</h1>
      <DataTable
        headings={["Name", "Description", "Status", "Action"]}
        rows={vendors.map((vendor) => {
          const approved = vendor.status === "approved";
          return [
            vendor.name,
            <span key="description" className="block min-w-60 whitespace-normal">{vendor.description}</span>,
            <Status key="status" value={vendor.status} />,
            <form key="action" action={setVendorStatus.bind(null, vendor.id, approved ? "suspended" : "approved")}>
              <button className="link">
                {approved ? "Suspend" : "Approve"}<span className="sr-only"> {vendor.name}</span>
              </button>
            </form>,
          ];
        })}
      />
    </>
  );
}
