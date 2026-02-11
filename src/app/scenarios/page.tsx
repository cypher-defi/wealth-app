"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Icon } from "@/icons";
import { useTotals, useAllocation } from "@/lib/store";
import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { ChartTooltip } from "@/components/charts/ChartTooltip";

const presetScenarios = [
  {
    id: "bear",
    label: "Bear Market (-20%)",
    description: "Global equity markets drop 20%, real estate falls 10%",
    impacts: { "Real Estate": -10, Equities: -20, Cash: 0, Luxury: -5, Crypto: -35 },
  },
  {
    id: "rate-hike",
    label: "Interest Rate Hike",
    description: "Central banks raise rates by 2%, bonds fall, savings yield up",
    impacts: { "Real Estate": -8, Equities: -12, Cash: 2, Luxury: -3, Crypto: -15 },
  },
  {
    id: "inflation",
    label: "High Inflation (8%+)",
    description: "Sustained inflation erodes cash, boosts hard assets",
    impacts: { "Real Estate": 5, Equities: -5, Cash: -8, Luxury: 10, Crypto: 15 },
  },
  {
    id: "boom",
    label: "Bull Market (+30%)",
    description: "Strong economic recovery, equities and crypto surge",
    impacts: { "Real Estate": 8, Equities: 30, Cash: 1, Luxury: 12, Crypto: 50 },
  },
];

export default function ScenariosPage() {
  const { netWorth } = useTotals();
  const allocationBreakdown = useAllocation();
  const [selected, setSelected] = useState(presetScenarios[0]);
  const [customScenario, setCustomScenario] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{ summary?: string; overall_impact_pct?: number; category_impacts?: Record<string, number> } | null>(null);

  const impactData = allocationBreakdown.map((item) => {
    const pct = selected.impacts[item.category as keyof typeof selected.impacts] || 0;
    const impact = Math.round(item.value * (pct / 100));
    return {
      category: item.category,
      "Current Value": item.value,
      "Projected Change": impact,
      "New Value": item.value + impact,
    };
  });

  const totalImpact = impactData.reduce((s, d) => s + d["Projected Change"], 0);
  const newNetWorth = netWorth + totalImpact;
  const pctChange = netWorth > 0 ? ((totalImpact / netWorth) * 100).toFixed(1) : "0.0";

  const handleAiSimulate = async () => {
    if (!customScenario.trim()) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "simulate",
          scenario: customScenario,
          portfolio: Object.fromEntries(allocationBreakdown.map((a) => [a.category, a.value])),
        }),
      });
      const data = await res.json();
      setAiResult(data.simulation);
    } catch {
      setAiResult({ summary: "AI simulation failed. Please try again." });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppShell title="Scenario Simulator">
      {/* Scenario Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {presetScenarios.map((scenario) => (
          <motion.button
            key={scenario.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelected(scenario)}
            className={`text-left p-5 rounded-3xl border transition-all ${
              selected.id === scenario.id
                ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20"
                : "bg-surface border-white/6 shadow-sm hover:border-blue-200"
            }`}
          >
            <h3 className={`text-sm font-semibold mb-1 ${selected.id === scenario.id ? "text-white" : "text-text-primary"}`}>
              {scenario.label}
            </h3>
            <p className={`text-xs leading-relaxed ${selected.id === scenario.id ? "text-blue-100" : "text-text-secondary"}`}>
              {scenario.description}
            </p>
          </motion.button>
        ))}
      </div>

      {/* Impact Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-surface rounded-3xl p-8 shadow-sm border border-white/6">
          <p className="text-sm text-text-secondary mb-2">Current Net Worth</p>
          <p className="text-3xl font-bold text-text-primary">${(netWorth / 1_000_000).toFixed(2)}M</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-3xl p-8 shadow-sm border ${totalImpact >= 0 ? "bg-emerald-500/10 border-emerald-500/20" : "bg-red-500/10 border-red-500/20"}`}
        >
          <p className="text-sm text-text-secondary mb-2">Projected Impact</p>
          <p className={`text-3xl font-bold ${totalImpact >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {totalImpact >= 0 ? "+" : ""}${(totalImpact / 1_000).toFixed(0)}k
            <span className="text-lg ml-2">({pctChange}%)</span>
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-surface rounded-3xl p-8 shadow-sm border border-white/6">
          <p className="text-sm text-text-secondary mb-2">Projected Net Worth</p>
          <p className="text-3xl font-bold text-text-primary">${(newNetWorth / 1_000_000).toFixed(2)}M</p>
        </motion.div>
      </div>

      {/* Impact Chart */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-surface rounded-3xl p-8 shadow-sm border border-white/6">
        <h3 className="font-bold text-text-primary mb-6">Impact by Category</h3>
        <ResponsiveContainer width="100%" height={256}>
          <ReBarChart data={impactData} barCategoryGap="20%">
            <XAxis
              dataKey="category"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              tickFormatter={(v) => `$${(v / 1_000).toFixed(0)}k`}
            />
            <Tooltip
              content={
                <ChartTooltip
                  valueFormatter={(v) => `$${(v / 1_000).toFixed(0)}k`}
                />
              }
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
            />
            <Legend
              wrapperStyle={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}
            />
            <Bar
              dataKey="Current Value"
              fill="#3b82f6"
              radius={[4, 4, 0, 0]}
              animationBegin={0}
              animationDuration={800}
            />
            <Bar
              dataKey="New Value"
              fill="#22c55e"
              radius={[4, 4, 0, 0]}
              animationBegin={0}
              animationDuration={800}
            />
          </ReBarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Custom AI Scenario */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-surface rounded-3xl p-8 shadow-sm border border-white/6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-violet-500/10 rounded-xl text-violet-400">
            <Icon name="insights" size="sm" />
          </div>
          <h3 className="font-bold text-text-primary">AI Scenario Simulator</h3>
        </div>
        <p className="text-sm text-text-secondary mb-4">
          Describe any hypothetical scenario and our AI will estimate the impact on your portfolio.
        </p>
        <textarea
          value={customScenario}
          onChange={(e) => setCustomScenario(e.target.value)}
          placeholder="e.g., What if Dubai property prices drop 25% and crypto doubles?"
          className="w-full h-24 p-4 bg-surface-2 border border-white/10 rounded-2xl text-sm text-text-primary placeholder:text-text-secondary resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleAiSimulate}
          disabled={aiLoading || !customScenario.trim()}
          className="mt-4 px-6 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-full shadow-lg shadow-purple-600/20 transition-all"
        >
          {aiLoading ? "Simulating..." : "Simulate with AI"}
        </button>

        {aiResult && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-5 bg-violet-500/10 border border-violet-500/20 rounded-2xl">
            <h4 className="text-sm font-semibold text-violet-300 mb-2">AI Simulation Result</h4>
            {aiResult.overall_impact_pct != null && (
              <p className="text-lg font-bold text-violet-400 mb-2">
                Overall impact: {aiResult.overall_impact_pct > 0 ? "+" : ""}{aiResult.overall_impact_pct}%
              </p>
            )}
            {aiResult.category_impacts && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {Object.entries(aiResult.category_impacts).map(([cat, pct]) => (
                  <div key={cat} className="text-xs">
                    <span className="text-text-secondary">{cat}:</span>{" "}
                    <span className={`font-semibold ${Number(pct) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {Number(pct) >= 0 ? "+" : ""}{pct}%
                    </span>
                  </div>
                ))}
              </div>
            )}
            {aiResult.summary && <p className="text-sm text-violet-300 leading-relaxed">{aiResult.summary}</p>}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  );
}
