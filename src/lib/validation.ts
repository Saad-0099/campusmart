// Rules for data from forms. The browser can send anything, so the server checks everything again.
import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(72, "Wrong email or password"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "The name needs at least 2 characters").max(50, "The name is too long"),
  email,
  password: z.string().min(8, "The password needs at least 8 characters").max(72, "The password is too long"),
  role: z.enum(["buyer", "vendor"], "Choose buy or sell"), // nobody can register as admin
});

export const productSchema = z.object({
  title: z.string().trim().min(3, "The title needs at least 3 characters").max(100, "The title is too long"),
  description: z.string().trim().min(10, "The description needs at least 10 characters").max(1000, "The description is too long"),
  categoryId: z.coerce.number().int().positive("Choose a category"),
  price: z.coerce.number("Enter a price").min(1, "The price must be at least Rs 1").max(1_000_000, "The price is too high"),
  stock: z.coerce.number("Enter the stock").int("The stock must be a whole number").min(0, "The stock cannot be negative").max(10_000, "The stock is too high"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(3, "The shop name needs at least 3 characters").max(50, "The shop name is too long"),
  description: z.string().trim().min(10, "The description needs at least 10 characters").max(500, "The description is too long"),
});

export const quantitySchema = z.coerce.number().int().min(1).max(10);

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose a rating from 1 to 5").max(5, "Choose a rating from 1 to 5"),
  body: z.string().trim().min(3, "Write at least 3 characters").max(500, "The review is too long"),
});

// Only paths inside our own site are allowed after login.
// "https://evil.com", "//evil.com" and "/\evil.com" would all lead to another website.
export function safeNext(next: unknown) {
  return typeof next === "string" && /^\/(?![/\\])[^\\\s]*$/.test(next) ? next : undefined;
}
