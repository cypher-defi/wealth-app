"use client";

import { useEffect, type ReactNode } from "react";
import { useWealthStore } from "@/lib/store";

export function ClientProviders({ children }: { children: ReactNode }) {
  const setRates = useWealthStore((s) => s.setRates);

  useEffect(() => {
    fetch("/api/currency?base=USD")
      .then((r) => r.json())
      .then((data) => {
        if (data.rates) setRates(data.rates);
      })
      .catch(() => {
        /* silent — fallback rates already in store */
      });
  }, [setRates]);

  return <>{children}</>;
}
