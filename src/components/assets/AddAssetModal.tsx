"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/icons";
import { useWealthStore } from "@/lib/store";
import type { Asset } from "@/lib/mockData";

interface AddAssetModalProps {
  onClose: () => void;
  initialAiText?: string;
}

type AssetType = Asset["type"];

const ASSET_TYPES: { value: AssetType; label: string }[] = [
  { value: "property", label: "Property" },
  { value: "car", label: "Car" },
  { value: "watch", label: "Watch" },
  { value: "crypto", label: "Crypto" },
  { value: "investment", label: "Investment" },
  { value: "other", label: "Other" },
];

const CURRENCIES = ["USD", "EUR", "GBP", "AED", "AUD"];

export function AddAssetModal({ onClose, initialAiText = "" }: AddAssetModalProps) {
  const addAsset = useWealthStore((s) => s.addAsset);

  const [tab, setTab] = useState<"manual" | "ai">(initialAiText ? "ai" : "manual");
  const [aiText, setAiText] = useState(initialAiText);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [type, setType] = useState<AssetType>("property");
  const [value, setValue] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [notes, setNotes] = useState("");

  // Valuation hint
  const [valuationHint, setValuationHint] = useState<{ estimatedValue: number; currency: string; reasoning: string } | null>(null);

  // Validation
  const isValid = name.trim().length >= 2 && Number(value) > 0;

  // Auto-trigger AI parse if opened with initialAiText
  useEffect(() => {
    if (initialAiText.trim()) {
      handleAiParse();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAiParse() {
    if (!aiText.trim()) return;
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "parse-asset", description: aiText.trim() }),
      });
      const data = await res.json();
      if (data.error) {
        setAiError(data.error);
      } else if (data.asset) {
        const a = data.asset;
        if (a.name) setName(a.name);
        if (a.type && ASSET_TYPES.some((t) => t.value === a.type)) setType(a.type);
        if (a.estimatedValue) setValue(String(a.estimatedValue));
        if (a.currency && CURRENCIES.includes(a.currency)) setCurrency(a.currency);
        if (a.location) setLocation(a.location);
        if (a.notes) setNotes(a.notes);
        setTab("manual");
      } else {
        setAiError("Could not parse the description. Please try rephrasing or use the manual form.");
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI parsing failed. Please try again or use the manual form.");
    } finally {
      setAiLoading(false);
    }
  }

  async function fetchValuationHint() {
    if (!name.trim() || !type) return;
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "valuation-hint", description: `${name} (${type})${location ? `, located in ${location}` : ""}` }),
      });
      const data = await res.json();
      if (data.hint) setValuationHint(data.hint);
    } catch {
      // silently ignore valuation hint failures
    }
  }

  function handleSave() {
    if (!isValid) return;
    const asset: Asset = {
      id: crypto.randomUUID(),
      name: name.trim(),
      type,
      value: Number(value),
      currency,
      location: location.trim() || undefined,
      country: country.trim() || undefined,
      purchaseDate: purchaseDate || undefined,
      purchasePrice: purchasePrice ? Number(purchasePrice) : undefined,
      notes: notes.trim() || undefined,
    };
    addAsset(asset);
    onClose();
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
      />

      {/* Slide-over panel */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="fixed inset-y-0 right-0 w-full max-w-lg bg-surface shadow-2xl z-50 overflow-y-auto"
      >
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-text-primary">Add Asset</h2>
            <button onClick={onClose} className="text-text-secondary hover:text-white/70 transition-colors">
              <Icon name="close" size="md" />
            </button>
          </div>

          {/* Tab Toggle */}
          <div className="flex gap-1 bg-white/10 rounded-xl p-1">
            <button
              onClick={() => setTab("manual")}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                tab === "manual" ? "bg-surface text-text-primary shadow-sm" : "text-text-secondary"
              }`}
            >
              Manual
            </button>
            <button
              onClick={() => setTab("ai")}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                tab === "ai" ? "bg-surface text-text-primary shadow-sm" : "text-text-secondary"
              }`}
            >
              AI Parse
            </button>
          </div>

          {/* AI Tab */}
          {tab === "ai" && (
            <div className="space-y-4">
              <p className="text-sm text-text-secondary">
                Describe your asset in natural language and AI will fill in the form for you.
              </p>
              <textarea
                value={aiText}
                onChange={(e) => setAiText(e.target.value)}
                placeholder='e.g. "I have a Patek Philippe Nautilus worth about $180k, bought in 2019 for $95k"'
                rows={4}
                className="w-full rounded-2xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 resize-none"
              />
              <button
                onClick={handleAiParse}
                disabled={aiLoading || !aiText.trim()}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl shadow-lg shadow-purple-600/20 transition-all"
              >
                {aiLoading ? "Parsing..." : "Parse with AI"}
              </button>
              {aiError && (
                <p className="text-sm text-red-500">{aiError}</p>
              )}
            </div>
          )}

          {/* Manual Tab / Form */}
          {tab === "manual" && (
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rolex Submariner"
                  className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Type *</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AssetType)}
                  className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                >
                  {ASSET_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Value + Currency */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Value *</label>
                  <input
                    type="number"
                    min="0"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onBlur={fetchValuationHint}
                    placeholder="0"
                    className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                  />
                  {valuationHint && (
                    <p className="text-xs text-purple-600 mt-1">
                      AI suggests: {new Intl.NumberFormat("en-US", { style: "currency", currency: valuationHint.currency, maximumFractionDigits: 0 }).format(valuationHint.estimatedValue)}
                      <span className="text-text-secondary ml-1">({valuationHint.reasoning})</span>
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Dubai Marina, UAE"
                  className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                />
              </div>

              {/* Country */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Country Code</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value.toUpperCase().slice(0, 2))}
                  placeholder="e.g. AE, US, UK"
                  maxLength={2}
                  className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                />
              </div>

              {/* Purchase Date + Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Purchase Date</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Purchase Price</label>
                  <input
                    type="number"
                    min="0"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional details..."
                  rows={2}
                  className="w-full rounded-xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-text-primary placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 resize-none"
                />
              </div>

              {/* Save Button */}
              <button
                onClick={handleSave}
                disabled={!isValid}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all"
              >
                Save Asset
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}
