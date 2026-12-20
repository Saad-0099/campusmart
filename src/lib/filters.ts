// Turns text from the URL into clean values we can trust

type SearchParams = Record<string, string | string[] | undefined>;

export type Filters = {
  q: string;
  category: string;
  min?: number;
  max?: number;
  sort: "newest" | "price-low" | "price-high";
  page: number; // only for showing "Page 2"
  after: string; // price and id of the last product on the previous page, for example "45000-812"
};

function text(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

function positiveNumber(value: string | string[] | undefined) {
  const number = Number(text(value));
  return number > 0 ? Math.min(number, 1_000_000) : undefined; // "", "abc" and "-5" become undefined
}

// "12" becomes 12. Anything that is not a whole number becomes undefined.
export function toId(value: string) {
  return /^\d{1,9}$/.test(value) ? Number(value) : undefined;
}

export function parseFilters(params: SearchParams): Filters {
  const sort = text(params.sort);
  const after = /^\d{1,9}-\d{1,9}$/.test(text(params.after)) ? text(params.after) : "";
  return {
    q: text(params.q),
    category: text(params.category),
    min: positiveNumber(params.min),
    max: positiveNumber(params.max),
    sort: sort === "price-low" || sort === "price-high" ? sort : "newest",
    page: after ? Math.ceil(positiveNumber(params.page) ?? 1) : 1,
    after,
  };
}

// Builds a link to another page of results and keeps the current filters
export function catalogueUrl(filters: Filters, page: number, after: string) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, page, after })) {
    if (value) params.set(key, String(value));
  }
  return `/products?${params}`;
}
