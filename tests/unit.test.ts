// Fast tests of small functions. No browser and no database. Run with: npm test
import { describe, expect, test } from "vitest";
import { catalogueUrl, parseFilters, toId } from "@/lib/filters";
import { formatPrice, productImage } from "@/lib/format";
import { nextStatuses } from "@/lib/orders";
import { loginSchema, productSchema, quantitySchema, registerSchema, safeNext } from "@/lib/validation";

describe("filters from the URL", () => {
  test("valid values are kept", () => {
    const filters = parseFilters({ q: " calculus ", category: "books", max: "900", sort: "price-low" });
    expect(filters).toMatchObject({ q: "calculus", category: "books", max: 900, sort: "price-low", page: 1 });
  });

  test("bad values are ignored", () => {
    const filters = parseFilters({ min: "abc", max: "-5", sort: "hack", after: "x", page: "7" });
    expect(filters).toMatchObject({ min: undefined, max: undefined, sort: "newest", after: "", page: 1 });
  });

  test("the link to the next page keeps the filters", () => {
    const url = catalogueUrl(parseFilters({ q: "mouse", sort: "price-low" }), 2, "45000-812");
    expect(url).toBe("/products?q=mouse&sort=price-low&page=2&after=45000-812");
  });

  test("an id must be a whole number", () => {
    expect(toId("12")).toBe(12);
    expect(toId("12abc")).toBeUndefined();
    expect(toId("-1")).toBeUndefined();
  });
});

describe("display", () => {
  test("cents are shown as rupees", () => {
    expect(formatPrice(250000)).toBe("Rs 2,500");
    expect(formatPrice(123450)).toBe("Rs 1,234.5");
  });

  test("a product without a photo gets its category drawing", () => {
    expect(productImage(null, "books/engineering")).toBe("/books.svg");
    expect(productImage("/photo.png", "books")).toBe("/photo.png");
  });
});

describe("validation", () => {
  const person = { name: "Sara", email: "Sara@Campus.test", password: "longpassword", role: "buyer" };

  test("the email is saved in small letters", () => {
    expect(registerSchema.parse(person).email).toBe("sara@campus.test");
  });

  test("nobody can register as admin", () => {
    expect(registerSchema.safeParse({ ...person, role: "admin" }).success).toBe(false);
  });

  test("a short password and a wrong email are refused", () => {
    expect(registerSchema.safeParse({ ...person, password: "1234567" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "sara", password: "longpassword" }).success).toBe(false);
  });

  test("a product needs a positive price and a whole stock number", () => {
    const product = { title: "Desk Lamp", description: "A nice bright lamp", categoryId: "1", price: "500", stock: "3" };
    expect(productSchema.safeParse(product).success).toBe(true);
    expect(productSchema.safeParse({ ...product, price: "-5" }).success).toBe(false);
    expect(productSchema.safeParse({ ...product, stock: "1.5" }).success).toBe(false);
  });

  test("the quantity must be from 1 to 10", () => {
    expect(quantitySchema.parse("3")).toBe(3);
    expect(quantitySchema.safeParse("0").success).toBe(false);
    expect(quantitySchema.safeParse("11").success).toBe(false);
  });

  test("after login only paths of our own site are allowed", () => {
    expect(safeNext("/products/5")).toBe("/products/5");
    for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "", null]) {
      expect(safeNext(bad)).toBeUndefined();
    }
  });
});

test("order status can only move forward", () => {
  expect(nextStatuses("reserved")).toEqual(["confirmed", "cancelled"]);
  expect(nextStatuses("confirmed")).toEqual(["completed", "cancelled"]);
  expect(nextStatuses("completed")).toEqual([]);
  expect(nextStatuses("cancelled")).toEqual([]);
});
