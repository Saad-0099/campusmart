"use client"; // asks the server for the stock every 5 seconds

import { useJson } from "@/lib/use-json";

export function StockBadge({ productId }: { productId: number }) {
  const { data, failed } = useJson<{ stock: number }>(`/api/products/${productId}/stock`, 5000);

  let message = "Checking stock...";
  let colour = "text-muted";
  if (failed) {
    message = "Stock is not available right now";
  } else if (data) {
    message = data.stock > 0 ? `${data.stock} in stock` : "Out of stock";
    colour = data.stock > 0 ? "text-emerald-300" : "text-danger";
  }

  return <p aria-live="polite" className={`font-semibold ${colour}`}>{message}</p>;
}
