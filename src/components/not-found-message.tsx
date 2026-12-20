import Link from "next/link";

type Props = { title: string; href: string; linkText: string };

// Shared by every not-found.tsx file
export function NotFoundMessage({ title, href, linkText }: Props) {
  return (
    <div className="py-16 text-center">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>
      <Link href={href} className="btn">{linkText}</Link>
    </div>
  );
}
