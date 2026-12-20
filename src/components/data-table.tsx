type Props = { headings: string[]; rows: React.ReactNode[][] };

// Simple table used by the account, vendor and admin pages
export function DataTable({ headings, rows }: Props) {
  if (rows.length === 0) return <p className="card text-muted">Nothing here yet.</p>;

  return (
    <div className="relative overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-raised">
          <tr>
            {headings.map((heading) => <th key={heading} scope="col" className="whitespace-nowrap px-3 py-3 font-semibold">{heading}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, row) => (
            <tr key={row} className="border-t border-line hover:bg-raised">
              {cells.map((cell, column) => <td key={column} className="whitespace-nowrap px-3 py-3">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
