"use client"; // needs useState to open and close on phones

import { useState } from "react";

// The form inside (children) stays a Server Component
export function FilterDrawer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-6 md:w-56 md:shrink-0">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="btn mb-3 md:hidden">
        {open ? "Hide filters" : "Show filters"}
      </button>
      <div className={open ? "block" : "hidden md:block"}>{children}</div>
    </div>
  );
}
