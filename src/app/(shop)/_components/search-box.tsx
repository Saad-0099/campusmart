"use client"; // needs typing events and the router hooks

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/data";
import { useJson } from "@/lib/use-json";

export function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Suggestions from our API. A null url means no request.
  const [typed, setTyped] = useState("");
  const { data } = useJson<{ products: Product[] }>(
    typed.length > 1 ? `/api/products?q=${encodeURIComponent(typed)}` : null,
  );
  const suggestions = new Set(data?.products.map((product) => product.title)); // Set removes duplicates

  // If the URL changes another way (a link or the Back button), show its value in the box,
  // but do not overwrite the text while the user is typing in the catalogue
  useEffect(() => {
    const typing = pathname === "/products" && input.current === document.activeElement;
    if (input.current && !typing) input.current.value = query;
  }, [query, pathname]);

  // If the user leaves the page, cancel the search that is still waiting
  useEffect(() => () => clearTimeout(timer.current), [pathname]);

  function search(text: string) {
    clearTimeout(timer.current);
    const onCatalogue = pathname === "/products";
    const params = new URLSearchParams(onCatalogue ? searchParams : undefined); // keep other filters
    params.delete("page"); // a new search starts at page 1
    params.delete("after");
    if (text.trim()) params.set("q", text.trim());
    else params.delete("q");

    const url = `/products?${params}`;
    if (onCatalogue) router.replace(url); // replace = no new history entry for each word
    else router.push(url); // push = the Back button returns to the previous page
  }

  // Debounce: search only after the user stops typing for 400 ms
  function handleChange(text: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setTyped(text.trim());
      search(text);
    }, 400);
  }

  return (
    <form
      role="search"
      className="w-full md:max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        search(input.current?.value ?? "");
      }}
    >
      <input
        ref={input}
        type="search"
        list="search-suggestions"
        maxLength={100}
        aria-label="Search products"
        placeholder="Search products..."
        defaultValue={query}
        onChange={(event) => handleChange(event.target.value)}
        className="input mt-0"
      />
      <datalist id="search-suggestions">
        {[...suggestions].map((title) => <option key={title} value={title} />)}
      </datalist>
    </form>
  );
}
