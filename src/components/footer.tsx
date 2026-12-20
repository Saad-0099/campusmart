import Link from "next/link";

const columns = [
  { title: "Shop", links: [["/products", "All products"], ["/vendors", "Vendors"]] },
  { title: "Sell", links: [["/register", "Open a shop"], ["/help/vendors/start-selling", "How selling works"]] },
  { title: "Help", links: [["/help", "Help centre"], ["/help/orders/refunds", "Refunds"]] },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 text-sm md:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold">Campus<span className="text-accent">Mart</span></p>
          <p className="mt-2 text-muted">The marketplace run by students.</p>
        </div>
        {columns.map(({ title, links }) => (
          <div key={title}>
            <p className="mb-3 font-semibold">{title}</p>
            <ul className="space-y-2">
              {links.map(([href, label]) => (
                <li key={href}><Link href={href} className="text-muted hover:text-accent">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
