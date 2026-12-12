"use client";

import { useEffect, useState } from "react";

/** Masa semasa yang dikemas kini berkala (lalai 30 saat). */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
