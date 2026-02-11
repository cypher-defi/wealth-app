"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Icon } from "@/icons";

const currencies = ["USD", "EUR", "GBP", "AED", "AUD"];
const syncOptions = ["Every hour", "Every 6 hours", "Daily", "Manual"];

export default function SettingsPage() {
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [syncFrequency, setSyncFrequency] = useState("Daily");
  const [hideBalances, setHideBalances] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [aiInsights, setAiInsights] = useState(true);

  return (
    <AppShell title="Settings">
      <div className="max-w-2xl space-y-6">
        {/* Currency */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
              <Icon name="globe" size="sm" />
            </div>
            <h3 className="font-bold text-text-primary">Base Currency</h3>
          </div>
          <p className="text-sm text-text-secondary mb-4">
            All values will be converted and displayed in this currency.
          </p>
          <div className="flex gap-3">
            {currencies.map((c) => (
              <button
                key={c}
                onClick={() => setBaseCurrency(c)}
                className={`px-4 py-2 text-sm font-semibold rounded-full transition-all ${
                  baseCurrency === c
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "bg-white/10 text-text-secondary hover:bg-white/15"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Sync Frequency */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Icon name="refresh" size="sm" />
            </div>
            <h3 className="font-bold text-text-primary">Sync Frequency</h3>
          </div>
          <p className="text-sm text-text-secondary mb-4">
            How often to sync bank accounts via Salt Edge.
          </p>
          <div className="flex gap-3">
            {syncOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSyncFrequency(opt)}
                className={`px-4 py-2 text-sm font-semibold rounded-full transition-all ${
                  syncFrequency === opt
                    ? "bg-green-600 text-white shadow-lg shadow-green-600/20"
                    : "bg-white/10 text-text-secondary hover:bg-white/15"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Toggles */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6 space-y-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-violet-500/10 rounded-xl text-violet-400">
              <Icon name="shield" size="sm" />
            </div>
            <h3 className="font-bold text-text-primary">Privacy & Features</h3>
          </div>

          {[
            {
              label: "Hide Balances",
              desc: "Replace values with ••••• for screen sharing",
              value: hideBalances,
              onChange: setHideBalances,
            },
            {
              label: "Notifications",
              desc: "Receive alerts for large balance changes",
              value: notifications,
              onChange: setNotifications,
            },
            {
              label: "AI Insights",
              desc: "Enable AI-powered allocation advice and risk alerts",
              value: aiInsights,
              onChange: setAiInsights,
            },
          ].map((toggle) => (
            <div
              key={toggle.label}
              className="flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  {toggle.label}
                </p>
                <p className="text-xs text-text-secondary">{toggle.desc}</p>
              </div>
              <button
                onClick={() => toggle.onChange(!toggle.value)}
                className={`w-12 h-7 rounded-full relative transition-colors duration-200 ${
                  toggle.value ? "bg-blue-600" : "bg-white/15"
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                    toggle.value ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </motion.div>

        {/* Connected Services */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-surface rounded-3xl p-6 shadow-sm border border-white/6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-yellow-500/10 rounded-xl text-yellow-400">
              <Icon name="link" size="sm" />
            </div>
            <h3 className="font-bold text-text-primary">Connected Services</h3>
          </div>

          <div className="space-y-4">
            {[
              { name: "Salt Edge", status: "Connected", connected: true },
              { name: "Supabase", status: "Connected", connected: true },
              { name: "Exchange Rates API", status: "Active", connected: true },
              { name: "AI Provider (Grok)", status: "Not configured", connected: false },
            ].map((service) => (
              <div
                key={service.name}
                className="flex items-center justify-between py-2"
              >
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {service.name}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    service.connected
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-white/10 text-text-secondary"
                  }`}
                >
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
