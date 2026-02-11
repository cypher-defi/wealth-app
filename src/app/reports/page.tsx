"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Icon, formatCurrency } from "@/icons";
import { useWealthStore, useTotals, useAllocation, netWorthHistory } from "@/lib/store";
import {
  AreaChart as ReAreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ChartTooltip } from "@/components/charts/ChartTooltip";

type ReportType = "summary" | "detailed" | "tax";

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("summary");
  const { netWorth, liquid, illiquid, debt } = useTotals();
  const allocationBreakdown = useAllocation();
  const accounts = useWealthStore((s) => s.accounts);
  const assets = useWealthStore((s) => s.assets);
  const liabilities = useWealthStore((s) => s.liabilities);

  const handleExportCSV = () => {
    const rows = [
      ["Category", "Name", "Type", "Value", "Currency"],
      ...accounts.map((a) => ["Account", a.name, a.type, String(a.balance), a.currency]),
      ...assets.map((a) => ["Asset", a.name, a.type, String(a.value), a.currency]),
      ...liabilities.map((l) => ["Liability", l.name, l.type, String(-l.balance), l.currency]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fino-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Reports">
      {/* Report Type Selector */}
      <div className="flex items-center gap-4">
        {(["summary", "detailed", "tax"] as ReportType[]).map((type) => (
          <button
            key={type}
            onClick={() => setReportType(type)}
            className={`px-5 py-2.5 text-sm font-semibold rounded-full transition-all ${
              reportType === type
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-surface text-text-secondary border border-white/10 hover:border-white/20"
            }`}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}

        <div className="ml-auto flex gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-5 py-2.5 bg-surface border border-white/10 hover:border-white/20 text-text-secondary text-sm font-semibold rounded-full transition-all"
          >
            <Icon name="download" size="xs" />
            Export CSV
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-full shadow-lg shadow-blue-600/20 transition-all">
            <Icon name="pdf" size="xs" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Report Content */}
      <motion.div key={reportType} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Summary Header */}
        <div className="bg-surface rounded-3xl p-8 shadow-sm border border-white/6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-text-primary">Wealth Report</h2>
              <p className="text-sm text-text-secondary mt-1">
                Generated {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-text-secondary">Net Worth</p>
              <p className="text-3xl font-bold text-text-primary">{formatCurrency(netWorth, "USD", true)}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="p-4 bg-emerald-500/10 rounded-2xl">
              <p className="text-xs text-text-secondary mb-1">Total Assets</p>
              <p className="text-xl font-bold text-emerald-400">{formatCurrency(liquid + illiquid, "USD", true)}</p>
            </div>
            <div className="p-4 bg-red-500/10 rounded-2xl">
              <p className="text-xs text-text-secondary mb-1">Total Liabilities</p>
              <p className="text-xl font-bold text-red-400">{formatCurrency(debt, "USD", true)}</p>
            </div>
            <div className="p-4 bg-blue-500/10 rounded-2xl">
              <p className="text-xs text-text-secondary mb-1">Accounts</p>
              <p className="text-xl font-bold text-blue-400">{accounts.length + assets.length}</p>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6">
            <h3 className="font-bold text-text-primary mb-4">Net Worth Trend</h3>
            <ResponsiveContainer width="100%" height={192}>
              <ReAreaChart data={netWorthHistory}>
                <defs>
                  <linearGradient id="reportNwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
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
                      valueFormatter={(v) => `$${(v / 1_000_000).toFixed(2)}M`}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#reportNwGrad)"
                  animationBegin={0}
                  animationDuration={800}
                />
              </ReAreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6">
            <h3 className="font-bold text-text-primary mb-4">Allocation Breakdown</h3>
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationBreakdown}
                    dataKey="value"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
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
          </div>
        </div>

        {/* Detailed Table */}
        {reportType !== "summary" && (
          <div className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6 overflow-x-auto">
            <h3 className="font-bold text-text-primary mb-4">
              {reportType === "tax" ? "Tax-Relevant Holdings" : "All Holdings"}
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary border-b border-white/6">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium text-right">Value</th>
                  <th className="pb-3 font-medium">Currency</th>
                  <th className="pb-3 font-medium">Country</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {accounts.map((a) => (
                  <tr key={a.id} className="text-text-primary">
                    <td className="py-3 font-medium text-text-primary">{a.name}</td>
                    <td>Account</td>
                    <td className="capitalize">{a.type}</td>
                    <td className="text-right font-semibold">{formatCurrency(a.balance, a.currency)}</td>
                    <td>{a.currency}</td>
                    <td>{a.country}</td>
                  </tr>
                ))}
                {assets.map((a) => (
                  <tr key={a.id} className="text-text-primary">
                    <td className="py-3 font-medium text-text-primary">{a.name}</td>
                    <td>Asset</td>
                    <td className="capitalize">{a.type}</td>
                    <td className="text-right font-semibold">{formatCurrency(a.value, a.currency)}</td>
                    <td>{a.currency}</td>
                    <td>{a.country || "—"}</td>
                  </tr>
                ))}
                {liabilities.map((l) => (
                  <tr key={l.id} className="text-red-400">
                    <td className="py-3 font-medium">{l.name}</td>
                    <td>Liability</td>
                    <td className="capitalize">{l.type}</td>
                    <td className="text-right font-semibold">-{formatCurrency(l.balance, l.currency)}</td>
                    <td>{l.currency}</td>
                    <td>—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </AppShell>
  );
}
