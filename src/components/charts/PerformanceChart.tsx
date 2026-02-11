"use client";

import { motion } from "framer-motion";
import {
  AreaChart as ReAreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Icon } from "@/icons";
import { ChartTooltip } from "./ChartTooltip";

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

      <ResponsiveContainer width="100%" height={160}>
        <ReAreaChart data={data}>
          <defs>
            <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
          />
          <Tooltip
            content={
              <ChartTooltip
                valueFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
              />
            }
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#perfGrad)"
            animationBegin={0}
            animationDuration={800}
          />
        </ReAreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
