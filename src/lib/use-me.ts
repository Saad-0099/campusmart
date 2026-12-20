"use client";

import { useJson } from "./use-json";

export type Me = {
  user: { name: string; role: "buyer" | "vendor" | "admin" } | null;
  wishlist: number[];
};

// Public pages are static and the same for everyone, so the browser asks who is logged in
export function useMe() {
  return useJson<Me>("/api/me");
}
