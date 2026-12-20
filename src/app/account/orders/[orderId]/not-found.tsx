import { NotFoundMessage } from "@/components/not-found-message";

export default function NotFound() {
  return <NotFoundMessage title="Order not found" href="/account/orders" linkText="Back to my orders" />;
}
