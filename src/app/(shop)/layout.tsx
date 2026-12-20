import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SearchBox } from "./_components/search-box";

// Catalogue pages: header with a search box, and footer
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header>
        {/* Suspense: the search box reads the query string, which is unknown at build time */}
        <Suspense fallback={<div className="h-12 w-full md:max-w-sm" />}>
          <SearchBox />
        </Suspense>
      </Header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <Footer />
    </>
  );
}
