// Coloured label for the status of an order, product or vendor
const colours: Record<string, string> = {
  completed: "text-emerald-300", approved: "text-emerald-300", published: "text-emerald-300",
  confirmed: "text-sky-300",
  reserved: "text-accent", pending: "text-accent",
  cancelled: "text-danger", suspended: "text-danger",
};

export function Status({ value }: { value: string }) {
  return (
    <span className={`inline-block rounded-full border border-current px-2.5 py-0.5 text-xs font-semibold ${colours[value] ?? "text-muted"}`}>
      {value}
    </span>
  );
}
