"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Icon, formatCurrency } from "@/icons";
import { useTotals, useAllocation } from "@/lib/store";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ChartTooltip } from "@/components/charts/ChartTooltip";

const defaultInsights = [
  {
    type: "warning" as const,
    title: "Real Estate Overconcentration",
    description: "Real estate represents a large share of your portfolio. Consider diversifying to reduce geographic and asset-class risk. Target: <40% in any single category.",
    severity: "high",
    action: "Review allocation",
  },
  {
    type: "info" as const,
    title: "Strong Liquidity Position",
    description: "Your liquid assets cover multiple years of liabilities. This is above the recommended 2x threshold. Well positioned for opportunities.",
    severity: "good",
    action: "View details",
  },
  {
    type: "warning" as const,
    title: "Currency Concentration Risk",
    description: "A significant portion of your wealth is denominated in USD. Consider hedging with EUR or GBP-denominated assets to reduce FX exposure.",
    severity: "medium",
    action: "View currencies",
  },
  {
    type: "info" as const,
    title: "Luxury Assets Appreciating",
    description: "Your watches have appreciated since purchase. Market remains strong for collectible timepieces.",
    severity: "good",
    action: "View assets",
  },
  {
    type: "warning" as const,
    title: "Low Debt-to-Asset Ratio",
    description: "Your debt ratio is very low. You may be underleveraged — consider strategic debt for tax-efficient property investments.",
    severity: "low",
    action: "Explore options",
  },
];

const severityColors = {
  high: "border-red-500/20 bg-red-500/10",
  medium: "border-yellow-500/20 bg-yellow-500/10",
  low: "border-blue-500/20 bg-blue-500/10",
  good: "border-green-500/20 bg-green-500/10",
};

const severityBadge = {
  high: "bg-red-500/15 text-red-400",
  medium: "bg-yellow-500/15 text-yellow-400",
  low: "bg-blue-500/15 text-blue-400",
  good: "bg-green-500/15 text-green-400",
};

export default function InsightsPage() {
  const { netWorth, liquid, illiquid, debt } = useTotals();
  const allocationBreakdown = useAllocation();
  const liquidityRatio = liquid + illiquid > 0 ? ((liquid / (liquid + illiquid)) * 100).toFixed(0) : "0";
  const debtRatio = netWorth > 0 ? ((debt / netWorth) * 100).toFixed(1) : "0.0";

  const [insights, setInsights] = useState(defaultInsights);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const categories = Object.fromEntries(allocationBreakdown.map((a) => [a.category, a.value]));
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "allocation-advice",
          portfolio: { liquid, illiquid, debt, categories },
        }),
      });
      const data = await res.json();
      if (data.advice && typeof data.advice === "string") {
        const bullets = data.advice
          .split(/\n/)
          .filter((line: string) => line.trim().startsWith("-") || line.trim().startsWith("•") || line.trim().match(/^\d+\./))
          .map((line: string) => line.replace(/^[-•\d.]\s*/, "").trim())
          .filter(Boolean);

        if (bullets.length > 0) {
          setInsights(
            bullets.map((b: string, i: number) => ({
              type: (i % 2 === 0 ? "warning" : "info") as "warning" | "info",
              title: b.split(".")[0]?.slice(0, 60) || "AI Insight",
              description: b,
              severity: i === 0 ? "high" : i < 3 ? "medium" : "low",
              action: "View details",
            })),
          );
        }
      }
    } catch {
      /* keep existing insights on failure */
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <AppShell title="AI Insights">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Health Score", value: "82/100", color: "text-emerald-400" },
          { label: "Liquidity Ratio", value: `${liquidityRatio}%`, color: "text-blue-400" },
          { label: "Debt Ratio", value: `${debtRatio}%`, color: "text-violet-400" },
          { label: "Diversification", value: allocationBreakdown.length >= 4 ? "Good" : "Medium", color: "text-yellow-400" },
        ].map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6 text-center"
          >
            <p className="text-xs text-text-secondary mb-2">{metric.label}</p>
            <p className={`text-2xl font-bold ${metric.color}`}>{metric.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Allocation Doctor */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-4 bg-surface rounded-3xl p-6 shadow-sm border border-white/6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
              <Icon name="shield" size="sm" />
            </div>
            <h3 className="font-bold text-text-primary">Allocation Doctor</h3>
          </div>

          <div className="h-52 mb-4 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationBreakdown}
                  dataKey="value"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  strokeWidth={0}
                  animationBegin={0}
                  animationDuration={800}
                >
                  {allocationBreakdown.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <ChartTooltip
                      valueFormatter={(v) => formatCurrency(v, "USD", true)}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {allocationBreakdown.map((item) => {
              const total = allocationBreakdown.reduce((s, d) => s + d.value, 0);
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.category} className="flex justify-between text-sm">
                  <span className="text-text-secondary">{item.category}</span>
                  <span className="font-semibold text-text-primary">{pct}%</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Insights Feed */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-text-primary">Risk Alerts & Insights</h3>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="text-sm text-blue-400 font-semibold hover:underline disabled:opacity-50"
            >
              {refreshing ? "Analyzing..." : "Refresh Analysis"}
            </button>
          </div>

          {insights.map((insight, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className={`rounded-2xl p-6 border ${severityColors[insight.severity as keyof typeof severityColors]}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Icon
                    name={insight.type === "warning" ? "warning" : "info"}
                    size="sm"
                    className={insight.type === "warning" ? "text-yellow-400" : "text-blue-400"}
                  />
                  <h4 className="text-sm font-semibold text-text-primary">{insight.title}</h4>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${severityBadge[insight.severity as keyof typeof severityBadge]}`}>
                  {insight.severity}
                </span>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed ml-9 mb-3">{insight.description}</p>
              <button className="ml-9 text-xs text-blue-400 font-semibold hover:underline">{insight.action}</button>
            </motion.div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
