"use client"; // error boundaries must be Client Components, and the button needs onClick

import { useEffect } from "react";

// Shared by every error.tsx file. Next.js passes both props.
export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div role="alert" className="py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="my-4">This page could not be loaded.</p>
      {/* retry() asks the server for this part of the page again */}
      <button onClick={() => retry()} className="btn">Try again</button>
    </div>
  );
}
