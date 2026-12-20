import { NotFoundMessage } from "@/components/not-found-message";

export default function NotFound() {
  return <NotFoundMessage title="Category not found" href="/products" linkText="See all products" />;
}
