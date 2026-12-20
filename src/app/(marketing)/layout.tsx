import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

// Home and help: header and footer, no search box
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <Footer />
    </>
  );
}
