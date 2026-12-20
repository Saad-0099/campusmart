// Prices are stored as whole numbers (cents/paisa), never as decimals
export function formatPrice(cents: number) {
  return `Rs ${(cents / 100).toLocaleString("en-US")}`;
}

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 10); // 2026-12-20
}

// The uploaded photo, or a drawing for the top-level category, for example /books.svg
export function productImage(imageUrl: string | null | undefined, categoryPath: string) {
  return imageUrl ?? `/${categoryPath.split("/")[0]}.svg`;
}
