"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Loads JSON in the browser, and loads it again every refreshMs milliseconds if given.
// A null url means "do not load". It replaces the SWR library, so every page has less JavaScript.
export function useJson<T>(url: string | null, refreshMs?: number) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const latestUrl = useRef(url);

  const reload = useCallback(async () => {
    if (!url) return;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const json = await response.json();
      if (latestUrl.current !== url) return; // a slow answer to an old question: ignore it
      setData(json);
      setFailed(false);
    } catch {
      if (latestUrl.current === url) setFailed(true);
    }
  }, [url]);

  useEffect(() => {
    latestUrl.current = url;
    const first = setTimeout(reload, 0);
    const timer = refreshMs
      ? setInterval(() => { if (!document.hidden) reload(); }, refreshMs) // pause in a hidden tab
      : undefined;
    return () => { clearTimeout(first); clearInterval(timer); }; // stop when the user leaves the page
  }, [url, reload, refreshMs]);

  return { data, failed, reload };
}
