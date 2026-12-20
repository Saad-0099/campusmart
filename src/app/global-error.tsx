"use client";

// Used only if the root layout itself crashes.
// It replaces the root layout, so it needs its own <html> and <body>.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", textAlign: "center", padding: "4rem 1rem", background: "#0b0e13", color: "#f5f7fb" }}>
        <title>Error | CampusMart</title>
        <h1>Something went wrong</h1>
        <button onClick={() => retry()}>Try again</button>
      </body>
    </html>
  );
}
