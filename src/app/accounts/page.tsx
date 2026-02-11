"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useWealthStore } from "@/lib/store";
import { Icon, formatCurrency } from "@/icons";
import { motion, AnimatePresence } from "framer-motion";
import { ConnectBankModal } from "@/components/accounts/ConnectBankModal";

const countryLabels: Record<string, string> = {
  AU: "Australia",
  UK: "United Kingdom",
  FR: "France",
  AE: "UAE",
  US: "United States",
};

const typeConfig: Record<
  string,
  { label: string; icon: "bank" | "wallet" | "investment" | "crypto"; bg: string; text: string }
> = {
  checking: { label: "Checking", icon: "bank", bg: "bg-blue-500/10", text: "text-blue-400" },
  savings: { label: "Savings", icon: "wallet", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  investment: { label: "Investment", icon: "investment", bg: "bg-violet-500/10", text: "text-violet-400" },
  crypto: { label: "Crypto", icon: "crypto", bg: "bg-amber-500/10", text: "text-amber-400" },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.45, ease: "easeOut" as const },
  }),
};

export default function AccountsPage() {
  const accounts = useWealthStore((s) => s.accounts);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const maxBalance = Math.max(...accounts.map((a) => a.balance), 0);

  return (
    <AppShell title="Bank Accounts">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">
          {accounts.length} connected accounts across{" "}
          {new Set(accounts.map((a) => a.country)).size} countries
        </p>
        <button
          onClick={() => setShowConnectModal(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shadow-lg shadow-blue-600/20"
        >
          <Icon name="plus" size="sm" className="text-white" />
          Connect Bank
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {accounts.map((account, i) => {
          const config = typeConfig[account.type] || typeConfig.checking;
          const barWidth = maxBalance > 0 ? (account.balance / maxBalance) * 100 : 0;

          return (
            <motion.div
              key={account.id}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="bg-surface rounded-3xl shadow-sm border border-white/6 p-6 flex flex-col gap-4 hover:border-white/12 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center`}>
                    <Icon name={config.icon} size="md" className={config.text} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{account.institution}</p>
                    <p className="text-xs text-text-secondary">{account.name}</p>
                  </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-white/5">
                  <Icon name="more" size="sm" className="text-white/40" />
                </button>
              </div>

              <p className="text-2xl font-bold text-text-primary tracking-tight">
                {formatCurrency(account.balance, account.currency)}
              </p>

              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidth}%` }}
                  transition={{ delay: i * 0.07 + 0.3, duration: 0.6, ease: "easeOut" as const }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">
                  {countryLabels[account.country] ?? account.country}
                </span>
                <span className={`px-2.5 py-1 rounded-full font-medium ${config.bg} ${config.text}`}>
                  {config.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                <Icon name="refresh" size="xs" className="text-white/20" />
                <span>Synced {new Date(account.lastSync).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {showConnectModal && (
          <ConnectBankModal onClose={() => setShowConnectModal(false)} />
        )}
      </AnimatePresence>
    </AppShell>
  );
}
