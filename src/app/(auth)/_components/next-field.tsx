"use client"; // reads the query string in the browser, so the login page can stay static

import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Sends ?next=/products/5 with the form, and keeps it on the link to the other page
export function NextField({ text, href, linkText }: { text: string; href: string; linkText: string }) {
  const next = useSearchParams().get("next");

  return (
    <>
      {next && <input type="hidden" name="next" value={next} />}
      <p className="text-sm">
        {text}{" "}
        <Link href={next ? `${href}?next=${encodeURIComponent(next)}` : href} className="link">{linkText}</Link>
      </p>
    </>
  );
}
