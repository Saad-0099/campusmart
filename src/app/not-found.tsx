import { NotFoundMessage } from "@/components/not-found-message";

// Shown for any URL that matches no route
export default function NotFound() {
  return <NotFoundMessage title="Page not found" href="/" linkText="Go to home page" />;
}
