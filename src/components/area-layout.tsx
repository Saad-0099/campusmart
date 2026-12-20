import { Suspense } from "react";
import { Header } from "./header";
import { NavLinks, type NavLink } from "./nav-links";

type Props = { title: string; links: NavLink[]; children: React.ReactNode };

// Header + sidebar, shared by the account, vendor and admin layouts
export function AreaLayout({ title, links, children }: Props) {
  return (
    <>
      <Header />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:flex md:gap-8">
        <aside className="mb-6 md:w-52 md:shrink-0">
          <div className="rounded-xl border border-line bg-surface p-3 md:sticky md:top-24">
            <p className="mb-2 px-3 pt-1 text-sm font-semibold text-muted">{title}</p>
            <nav aria-label={title} className="flex min-h-10 gap-1 overflow-x-auto md:flex-col">
              <Suspense>
                <NavLinks links={links} />
              </Suspense>
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
