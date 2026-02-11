"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useWealthStore } from "@/lib/store";
import { Icon, formatCurrency } from "@/icons";
import { motion } from "framer-motion";
import { useMemo } from "react";

const countryMeta: Record<string, { name: string; color: string; gradient: string }> = {
  AU: { name: "Australia", color: "#2563EB", gradient: "from-blue-500 to-blue-600" },
  UK: { name: "United Kingdom", color: "#7C3AED", gradient: "from-violet-500 to-violet-600" },
  FR: { name: "France", color: "#DB2777", gradient: "from-pink-500 to-pink-600" },
  AE: { name: "UAE", color: "#059669", gradient: "from-emerald-500 to-emerald-600" },
  US: { name: "United States", color: "#D97706", gradient: "from-amber-500 to-amber-600" },
};

/* flagcdn uses ISO 3166-1 alpha-2 codes — "UK" is not valid, must use "GB" */
const flagCode: Record<string, string> = { UK: "gb" };

const typeIcon: Record<string, "property" | "car" | "watch" | "bank" | "investment" | "crypto" | "wallet" | "globe"> = {
  property: "property",
  car: "car",
  watch: "watch",
  checking: "bank",
  savings: "wallet",
  investment: "investment",
  crypto: "crypto",
  other: "globe",
};

interface GroupedCountry {
  code: string;
  name: string;
  color: string;
  gradient: string;
  totalValue: number;
  items: { id: string; label: string; sublabel: string; value: number; currency: string; iconName: "property" | "car" | "watch" | "bank" | "investment" | "crypto" | "wallet" | "globe" }[];
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

export default function MapPage() {
  const assets = useWealthStore((s) => s.assets);
  const accounts = useWealthStore((s) => s.accounts);

  const { countries, grandTotal, totalCountries } = useMemo(() => {
    const map = new Map<string, GroupedCountry>();
    for (const [code, meta] of Object.entries(countryMeta)) {
      map.set(code, { code, ...meta, totalValue: 0, items: [] });
    }
    for (const a of assets) {
      const code = a.country;
      if (!code || !map.has(code)) continue;
      const group = map.get(code)!;
      group.totalValue += a.value;
      group.items.push({ id: a.id, label: a.name, sublabel: a.location ?? a.type, value: a.value, currency: a.currency, iconName: typeIcon[a.type] ?? "globe" });
    }
    for (const ac of accounts) {
      const code = ac.country;
      if (!code || !map.has(code)) continue;
      const group = map.get(code)!;
      group.totalValue += ac.balance;
      group.items.push({ id: ac.id, label: ac.name, sublabel: ac.institution, value: ac.balance, currency: ac.currency, iconName: typeIcon[ac.type] ?? "bank" });
    }
    const list = [...map.values()].filter((g) => g.items.length > 0).sort((a, b) => b.totalValue - a.totalValue);
    return { countries: list, grandTotal: list.reduce((s, c) => s + c.totalValue, 0), totalCountries: list.length };
  }, [assets, accounts]);

  const maxValue = Math.max(...countries.map((c) => c.totalValue), 0);

  return (
    <AppShell title="World Map">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-surface rounded-3xl shadow-sm border border-white/6 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">Global Wealth</p>
          <p className="text-3xl font-bold text-text-primary">{formatCurrency(grandTotal, "USD")}</p>
          <p className="text-sm text-text-secondary mt-1">Across {totalCountries} countries</p>
        </div>
        <Icon name="globe" size="lg" className="text-blue-400" />
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {countries.map((country) => {
          const pct = grandTotal > 0 ? Math.round((country.totalValue / grandTotal) * 100) : 0;
          return (
            <motion.div key={country.code} variants={fadeUp} className="bg-surface rounded-3xl shadow-sm border border-white/6 overflow-hidden">
              <div className="h-1.5 w-full bg-white/5">
                <motion.div className={`h-full bg-linear-to-r ${country.gradient}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: "easeOut" as const, delay: 0.3 }} />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img src={`https://flagcdn.com/w40/${flagCode[country.code] || country.code.toLowerCase()}.png`} alt={country.name} className="w-8 h-6 rounded object-cover shadow-sm" />
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">{country.name}</h3>
                      <p className="text-xs text-text-secondary">{country.items.length} items &bull; {pct}% of wealth</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-text-primary">{formatCurrency(country.totalValue, "USD", true)}</p>
                </div>
                <div className="space-y-3">
                  {country.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Icon name={item.iconName} size="sm" className="text-white/30" />
                        <div>
                          <p className="font-medium text-text-primary">{item.label}</p>
                          <p className="text-xs text-text-secondary">{item.sublabel}</p>
                        </div>
                      </div>
                      <p className="font-semibold text-text-primary">{formatCurrency(item.value, item.currency, true)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-6 pb-4">
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div className={`h-full bg-linear-to-r ${country.gradient}`} initial={{ width: 0 }} animate={{ width: `${maxValue > 0 ? Math.round((country.totalValue / maxValue) * 100) : 0}%` }} transition={{ duration: 0.9, ease: "easeOut" as const, delay: 0.4 }} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </AppShell>
  );
}
