"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useWealthStore, useTotals } from "@/lib/store";
import { Icon, formatCurrency } from "@/icons";
import { motion, AnimatePresence } from "framer-motion";
import { AddAssetModal } from "@/components/assets/AddAssetModal";

const typeIconMap: Record<string, "property" | "car" | "watch" | "crypto" | "investment" | "assets"> = {
  property: "property",
  car: "car",
  watch: "watch",
  crypto: "crypto",
  investment: "investment",
  other: "assets",
};

function gainLoss(current: number, purchase: number) {
  const pct = ((current - purchase) / purchase) * 100;
  return { pct, positive: pct >= 0 };
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: "easeOut" as const },
  }),
};

export default function AssetsPage() {
  const [tab, setTab] = useState<"assets" | "liabilities">("assets");
  const [aiText, setAiText] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalAiText, setAddModalAiText] = useState("");

  const assets = useWealthStore((s) => s.assets);
  const liabilities = useWealthStore((s) => s.liabilities);
  const { illiquid, debt } = useTotals();

  return (
    <AppShell title="Assets">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-surface rounded-2xl p-1 shadow-sm border border-white/6">
          <button
            onClick={() => setTab("assets")}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              tab === "assets"
                ? "bg-blue-600 text-white shadow"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Assets
          </button>
          <button
            onClick={() => setTab("liabilities")}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              tab === "liabilities"
                ? "bg-blue-600 text-white shadow"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Liabilities
          </button>
        </div>

        <button
          onClick={() => {
            setAddModalAiText("");
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-full text-sm font-semibold hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
        >
          <Icon name="plus" size="sm" className="text-white" />
          Add Asset
        </button>
      </div>

      {/* Summary row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="bg-surface rounded-3xl shadow-sm border border-white/6 p-6">
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
            Total Assets
          </p>
          <p className="text-2xl font-bold text-text-primary">
            {formatCurrency(illiquid, "USD")}
          </p>
          <p className="text-xs text-text-secondary mt-1">{assets.length} assets tracked</p>
        </div>
        <div className="bg-surface rounded-3xl shadow-sm border border-white/6 p-6">
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
            Total Liabilities
          </p>
          <p className="text-2xl font-bold text-red-400">
            {formatCurrency(debt, "USD")}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            {liabilities.length} liabilities tracked
          </p>
        </div>
      </motion.div>

      {/* Assets tab */}
      {tab === "assets" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {assets.map((asset, i) => {
            const iconName = typeIconMap[asset.type] || "assets";
            const gl = asset.purchasePrice
              ? gainLoss(asset.value, asset.purchasePrice)
              : null;

            return (
              <motion.div
                key={asset.id}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                className="bg-surface rounded-3xl shadow-sm border border-white/6 p-6 flex flex-col gap-4 hover:border-white/12 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                      <Icon name={iconName} size="md" className="text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary leading-tight">
                        {asset.name}
                      </h3>
                      <p className="text-xs text-text-secondary capitalize">{asset.type}</p>
                    </div>
                  </div>
                  <button className="text-white/20 hover:text-white/50 transition-colors">
                    <Icon name="more" size="sm" />
                  </button>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-0.5">Current Value</p>
                  <p className="text-xl font-bold text-text-primary">
                    {formatCurrency(asset.value, asset.currency)}
                  </p>
                </div>

                {asset.purchasePrice != null && gl && (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-text-secondary">Purchase Price</p>
                      <p className="text-sm font-medium text-text-secondary">
                        {formatCurrency(asset.purchasePrice, asset.currency)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                        gl.positive
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      <Icon name={gl.positive ? "arrowUp" : "arrowDown"} size="xs" />
                      {gl.positive ? "+" : ""}
                      {gl.pct.toFixed(1)}%
                    </span>
                  </div>
                )}

                {asset.location && (
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Icon name="map" size="xs" className="text-white/20" />
                    {asset.location}
                  </div>
                )}

                {asset.purchaseDate && (
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Icon name="calendar" size="xs" className="text-white/20" />
                    Purchased{" "}
                    {new Date(asset.purchaseDate).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Liabilities tab */}
      {tab === "liabilities" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {liabilities.map((liability, i) => (
            <motion.div
              key={liability.id}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              className="bg-surface rounded-3xl shadow-sm border border-white/6 p-6 flex flex-col gap-4 hover:border-white/12 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-red-500/10 flex items-center justify-center">
                    <Icon name="debt" size="md" className="text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary leading-tight">
                      {liability.name}
                    </h3>
                    <p className="text-xs text-text-secondary capitalize">{liability.type}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-text-secondary mb-0.5">Outstanding Balance</p>
                <p className="text-xl font-bold text-red-400">
                  {formatCurrency(liability.balance, liability.currency)}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-secondary">Interest Rate</p>
                  <p className="text-sm font-semibold text-text-primary">
                    {liability.interestRate}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-text-secondary">Monthly Payment</p>
                  <p className="text-sm font-semibold text-text-primary">
                    {formatCurrency(liability.monthlyPayment, liability.currency)}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* AI Asset Whisperer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="bg-surface rounded-3xl shadow-sm border border-white/6 p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-violet-500/10 flex items-center justify-center">
            <Icon name="insights" size="md" className="text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              AI Asset Whisperer
            </h3>
            <p className="text-xs text-text-secondary">
              Describe an asset in natural language and let AI parse it for you
            </p>
          </div>
        </div>

        <textarea
          value={aiText}
          onChange={(e) => setAiText(e.target.value)}
          placeholder='e.g. "I have a Rolex Submariner worth about $12k, bought in 2021 for $9,500"'
          rows={3}
          className="w-full rounded-2xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 resize-none transition-all"
        />

        <div className="flex justify-end mt-3">
          <button
            disabled={!aiText.trim()}
            onClick={() => {
              setAddModalAiText(aiText.trim());
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-full text-sm font-semibold hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-lg shadow-violet-600/20"
          >
            <Icon name="insights" size="sm" className="text-white" />
            Analyze
          </button>
        </div>
      </motion.div>

      {/* Add Asset Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddAssetModal
            onClose={() => setShowAddModal(false)}
            initialAiText={addModalAiText}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}
