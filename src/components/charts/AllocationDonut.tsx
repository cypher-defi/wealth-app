"use client";

import { motion } from "framer-motion";
import { DonutChart } from "@tremor/react";
import { Icon, formatCurrency } from "@/icons";

interface AllocationDonutProps {
  data: { category: string; value: number; color: string }[];
}

/* Map store hex colors to Tremor named colors (case-insensitive) */
const hexToTremor: Record<string, string> = {
  "#3b82f6": "blue",
  "#22c55e": "emerald",
  "#f59e0b": "amber",
  "#a855f7": "violet",
  "#ef4444": "rose",
  "#6b7280": "gray",
};

export function AllocationDonut({ data }: AllocationDonutProps) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const topCategory = data.length > 0 ? data.reduce((a, b) => (a.value > b.value ? a : b)) : null;
  const topPct = topCategory && total > 0 ? Math.round((topCategory.value / total) * 100) : 0;

  const tremorColors = data.map(
    (d) => hexToTremor[d.color.toLowerCase()] || "blue"
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6 flex flex-col relative"
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-sm font-bold text-text-secondary">Allocation</h3>
          <p className="text-xl font-bold text-text-primary mt-1">
            {formatCurrency(total, "USD", true)}
          </p>
        </div>
        <button className="text-white/30 hover:text-white/60">
          <Icon name="more" size="sm" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center py-2">
        <div className="w-40 h-40">
          <DonutChart
            data={data}
            index="category"
            category="value"
            colors={tremorColors}
            showLabel={true}
            label={`${topPct}%`}
            showAnimation={true}
            variant="donut"
            className="h-40"
          />
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
        {data.map((d) => {
          const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
          return (
            <div key={d.category} className="flex items-center gap-2 text-xs">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: d.color }}
              />
              <span className="text-text-secondary truncate">{d.category}</span>
              <span className="text-text-primary font-semibold ml-auto">{pct}%</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
