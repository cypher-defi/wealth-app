"use client";

import { motion } from "framer-motion";
import { AreaChart } from "@tremor/react";
import { Icon } from "@/icons";

interface PerformanceChartProps {
  data: { month: string; value: number }[];
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6 relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-bold text-text-primary">Performance</h3>
        <button className="text-white/30 hover:text-white/60">
          <Icon name="more" size="sm" />
        </button>
      </div>

      <AreaChart
        data={data}
        index="month"
        categories={["value"]}
        colors={["violet"]}
        showLegend={false}
        showYAxis={false}
        showXAxis={true}
        showGridLines={false}
        showAnimation={true}
        curveType="monotone"
        className="h-40 mt-2"
        valueFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
      />
    </motion.div>
  );
}
