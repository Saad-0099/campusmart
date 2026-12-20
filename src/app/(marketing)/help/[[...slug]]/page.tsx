import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { helpArticles } from "@/lib/help-articles";

export const metadata: Metadata = { title: "Help centre" };

// The whole page must be static. An unknown address then gets a real 404 status.
export const ensureStatic = "navigation";

// SSG: tells Next.js which help pages to build in advance
export function generateStaticParams() {
  return [{ slug: [] }, ...helpArticles.map((article) => ({ slug: article.slug.split("/") }))];
}

// Optional catch-all: /help gives slug = undefined, /help/orders/refunds gives ["orders", "refunds"]
export default async function HelpPage({ params }: PageProps<"/help/[[...slug]]">) {
  const { slug } = await params;

  if (!slug || slug.length === 0) {
    return (
      <>
        <h1 className="page-title">Help centre</h1>
        <ul className="space-y-3">
          {helpArticles.map((article) => (
            <li key={article.slug}>
              <Link href={`/help/${article.slug}`} className="card block hover:border-accent">
                {article.title}
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }

  const article = helpArticles.find((item) => item.slug === slug.join("/"));
  if (!article) notFound();

  return (
    <article>
      <h1 className="page-title">{article.title}</h1>
      <p className="mb-6">{article.body}</p>
      <Link href="/help" className="link">Back to all topics</Link>
    </article>
  );
}
