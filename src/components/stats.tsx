// Row of number cards, for example "Products: 12"
export function Stats({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {items.map(({ label, value }) => (
        <div key={label} className="card">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 text-3xl font-extrabold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
