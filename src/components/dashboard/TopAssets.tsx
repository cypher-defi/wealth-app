"use client";

import { motion } from "framer-motion";
import { Icon, formatCurrency } from "@/icons";
import { type Asset } from "@/lib/mockData";

interface TopAssetsProps {
  assets: (Asset & { valueInBase: number })[];
  maxValue: number;
  baseCurrency: string;
}

export function TopAssets({ assets, maxValue, baseCurrency }: TopAssetsProps) {
  const sorted = [...assets]
    .sort((a, b) => b.valueInBase - a.valueInBase)
    .slice(0, 5);

  const typeLabels: Record<string, string> = {
    property: "Real Estate",
    car: "Automobile",
    watch: "Luxury",
    crypto: "Crypto",
    investment: "Investment",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="lg:col-span-4 bg-surface rounded-3xl p-6 shadow-sm border border-white/6 flex flex-col h-full"
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-text-primary">Top Assets</h3>
        <button className="text-white/30 hover:text-white/60">
          <Icon name="more" size="sm" />
        </button>
      </div>

      {/* Abstract Map */}
      <div className="relative w-full h-40 bg-surface-2 rounded-2xl mb-6 overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="w-16 h-16 bg-blue-500/20 rounded-full absolute top-4 left-8 blur-xl" />
        <div className="w-20 h-20 bg-blue-500/20 rounded-full absolute bottom-4 right-8 blur-xl" />
        <svg
          viewBox="0 0 200 100"
          className="w-full h-full text-blue-500/30 fill-current opacity-50 p-4"
        >
          <path
            d="M20,50 Q40,20 60,40 T100,50 T140,40 T180,60"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <circle
            cx="60"
            cy="40"
            r="4"
            className="text-blue-400 fill-current animate-pulse"
          />
          <circle cx="140" cy="40" r="4" className="text-blue-400 fill-current" />
        </svg>
      </div>

      <div className="space-y-6 overflow-y-auto pr-2 flex-1">
        {sorted.map((asset) => (
          <div key={asset.id}>
            <div className="flex justify-between items-end mb-2">
              <div>
                <h4 className="text-sm font-semibold text-text-primary">
                  {asset.name}
                </h4>
                <p className="text-xs text-text-secondary">
                  {typeLabels[asset.type] || asset.type} •{" "}
                  {asset.country || "—"}
                </p>
              </div>
              <span className="text-sm font-bold text-text-primary">
                {formatCurrency(asset.valueInBase, baseCurrency, true)}
              </span>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${maxValue > 0 ? Math.round((asset.valueInBase / maxValue) * 100) : 0}%`,
                }}
                transition={{ duration: 0.8 }}
                className="bg-blue-500 h-full rounded-full"
                style={{
                  opacity: maxValue > 0 ? 0.4 + (asset.valueInBase / maxValue) * 0.6 : 0.4,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
