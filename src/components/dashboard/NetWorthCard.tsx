"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/icons";

interface NetWorthCardProps {
  netWorth: number;
  currency?: string;
  percentOfGoal?: number;
}

export function NetWorthCard({
  netWorth,
  currency = "USD",
  percentOfGoal = 75,
}: NetWorthCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="lg:col-span-5 bg-surface rounded-3xl p-8 border border-white/6 relative shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="absolute top-8 right-8 bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
        Live
      </div>
      <div className="flex flex-col h-full justify-between">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-text-secondary">
            Total Net Worth
          </span>
        </div>
        <h2 className="text-4xl lg:text-5xl font-bold text-text-primary tracking-tight mt-4 mb-2">
          {formatCurrency(netWorth, currency)}
        </h2>
        <div className="w-full bg-white/10 h-1.5 rounded-full mt-6 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentOfGoal}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="bg-blue-500 h-full rounded-full"
          />
        </div>
        <p className="text-xs text-text-secondary mt-2">
          {percentOfGoal}% to $5M goal
        </p>
      </div>
    </motion.div>
  );
}
