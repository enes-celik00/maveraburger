"use client";

import { useEffect, useState } from "react";

/**
 * Renders the copyright year dynamically in the client without breaking
 * Next.js Cache Components static prerendering.
 */
export function CopyrightYear({ initialYear = 2026 }: { initialYear?: number }) {
  const [year, setYear] = useState(initialYear);

  useEffect(() => {
    const nowYear = new Date().getFullYear();
    if (nowYear !== initialYear) {
      queueMicrotask(() => setYear(nowYear));
    }
  }, [initialYear]);

  return <>{year}</>;
}
