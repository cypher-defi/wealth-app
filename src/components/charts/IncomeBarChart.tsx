"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart } from "@tremor/react";
import { Icon } from "@/icons";
import { ImportIncomeModal } from "@/components/dashboard/ImportIncomeModal";

interface IncomeBarChartProps {
  data: { month: string; amount: number }[];
}

export function IncomeBarChart({ data }: IncomeBarChartProps) {
  const [showImport, setShowImport] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6 flex-1 overflow-hidden"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-text-primary">Monthly Income</h3>
        <button
          onClick={() => setShowImport(true)}
          className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
        >
          <Icon name="download" size="xs" />
          Import CSV
        </button>
      </div>

      <BarChart
        data={data}
        index="month"
        categories={["amount"]}
        colors={["blue"]}
        showLegend={false}
        showAnimation={true}
        showGridLines={false}
        showYAxis={false}
        className="h-44"
        valueFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
      />

      <AnimatePresence>
        {showImport && (
          <ImportIncomeModal onClose={() => setShowImport(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
