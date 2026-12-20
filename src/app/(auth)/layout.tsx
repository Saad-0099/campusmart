import Link from "next/link";

// Login and register: only a logo and a centred box
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="m-auto w-full max-w-md px-4 py-8">
      <Link href="/" className="mb-6 block text-center text-3xl font-extrabold tracking-tight">
        Campus<span className="text-accent">Mart</span>
      </Link>
      <div className="card md:p-8">{children}</div>
    </main>
  );
}
