"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/icons";
import { useWealthStore } from "@/lib/store";
import type { Account } from "@/lib/mockData";

interface ConnectBankModalProps {
  onClose: () => void;
}

type Step = "idle" | "creating" | "connecting" | "waiting" | "fetching" | "done" | "error";

function extractErrorMessage(data: Record<string, unknown>): string | null {
  if (data.error && typeof data.error === "object") {
    const err = data.error as Record<string, unknown>;
    if (typeof err.message === "string") return err.message;
    if (typeof err.class === "string") return err.class;
    return JSON.stringify(err);
  }
  if (data.error_message && typeof data.error_message === "string") return data.error_message;
  if (data.error_class && typeof data.error_class === "string") return data.error_class;
  if (data.error && typeof data.error === "string") return data.error;
  return null;
}

export function ConnectBankModal({ onClose }: ConnectBankModalProps) {
  const addAccount = useWealthStore((s) => s.addAccount);

  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState("");
  const [connectUrl, setConnectUrl] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [fetchedAccounts, setFetchedAccounts] = useState<Account[]>([]);

  async function startConnection() {
    setStep("creating");
    setError("");
    try {
      const identifier = `fino-user-${Date.now()}`;
      const custRes = await fetch("/api/saltedge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create-customer", identifier }),
      });
      const custData = await custRes.json();
      const custErr = extractErrorMessage(custData);
      if (custErr) throw new Error(custErr);

      const cId = custData.data?.customer_id || custData.data?.id;
      if (!cId) throw new Error("No customer ID returned from SaltEdge. Check your API credentials.");
      setCustomerId(cId);

      setStep("connecting");
      const connRes = await fetch("/api/saltedge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "connect", customerId: cId }),
      });
      const connData = await connRes.json();
      const connErr = extractErrorMessage(connData);
      if (connErr) throw new Error(connErr);

      const url = connData.data?.connect_url;
      if (!url) throw new Error("No connect URL returned");
      setConnectUrl(url);
      setStep("waiting");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection failed");
      setStep("error");
    }
  }

  async function fetchAccounts() {
    setStep("fetching");
    setError("");
    try {
      const connRes = await fetch("/api/saltedge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "connections", customerId }),
      });
      const connData = await connRes.json();
      const connections = connData.data || [];

      if (connections.length === 0) {
        throw new Error("No connections found. Please complete the bank authorization first.");
      }

      const allAccounts: Account[] = [];
      for (const conn of connections) {
        const acctRes = await fetch("/api/saltedge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "accounts", connectionId: conn.id }),
        });
        const acctData = await acctRes.json();
        const rawAccounts = acctData.data || [];

        for (const raw of rawAccounts) {
          allAccounts.push({
            id: `se-${raw.id}`,
            name: raw.name || "Bank Account",
            institution: conn.provider_name || "Connected Bank",
            type: mapAccountNature(raw.nature),
            balance: Number(raw.balance) || 0,
            currency: raw.currency_code || "USD",
            country: conn.country_code || "US",
            lastSync: new Date().toISOString().slice(0, 10),
          });
        }
      }

      setFetchedAccounts(allAccounts);
      setStep("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch accounts");
      setStep("error");
    }
  }

  function handleImportAccounts() {
    for (const acct of fetchedAccounts) {
      addAccount(acct);
    }
    onClose();
  }

  function handleOpenBankAuth() {
    if (connectUrl) {
      window.open(connectUrl, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-surface rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/10" onClick={(e) => e.stopPropagation()}>
          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                  <Icon name="bank" size="md" className="text-blue-400" />
                </div>
                <h2 className="text-lg font-bold text-text-primary">Connect Bank</h2>
              </div>
              <button onClick={onClose} className="text-text-secondary hover:text-white/70 transition-colors">
                <Icon name="close" size="md" />
              </button>
            </div>

            {/* Sandbox indicator */}
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <Icon name="warning" size="xs" className="text-amber-400" />
              <p className="text-xs text-amber-300">SaltEdge Sandbox Mode — use test credentials</p>
            </div>

            {/* Step: Idle */}
            {step === "idle" && (
              <div className="space-y-4">
                <p className="text-sm text-text-secondary leading-relaxed">
                  Connect your bank account securely through SaltEdge. Your credentials are never stored on our servers.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-text-secondary">
                    <div className="w-7 h-7 rounded-full bg-blue-500/15 flex items-center justify-center text-xs font-bold text-blue-400">1</div>
                    Create a secure session
                  </div>
                  <div className="flex items-center gap-3 text-sm text-text-secondary">
                    <div className="w-7 h-7 rounded-full bg-blue-500/15 flex items-center justify-center text-xs font-bold text-blue-400">2</div>
                    Authorize with your bank
                  </div>
                  <div className="flex items-center gap-3 text-sm text-text-secondary">
                    <div className="w-7 h-7 rounded-full bg-blue-500/15 flex items-center justify-center text-xs font-bold text-blue-400">3</div>
                    Import accounts automatically
                  </div>
                </div>
                <button
                  onClick={startConnection}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all"
                >
                  Start Connection
                </button>
              </div>
            )}

            {/* Step: Creating / Connecting */}
            {(step === "creating" || step === "connecting") && (
              <div className="flex flex-col items-center gap-4 py-8">
                <div className="w-12 h-12 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                <p className="text-sm text-text-secondary">
                  {step === "creating" ? "Creating secure session..." : "Setting up bank connection..."}
                </p>
              </div>
            )}

            {/* Step: Waiting for bank auth */}
            {step === "waiting" && (
              <div className="space-y-4">
                <div className="text-center py-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-3">
                    <Icon name="link" size="lg" className="text-emerald-400" />
                  </div>
                  <p className="text-sm font-semibold text-text-primary">Session ready</p>
                  <p className="text-xs text-text-secondary mt-1">Click below to authorize with your bank, then come back to import.</p>
                </div>
                <button
                  onClick={handleOpenBankAuth}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all"
                >
                  Open Bank Authorization
                </button>
                <button
                  onClick={fetchAccounts}
                  className="w-full py-3 bg-surface-2 border border-white/10 hover:border-white/20 text-text-primary text-sm font-semibold rounded-xl transition-all"
                >
                  I've completed authorization — fetch accounts
                </button>
              </div>
            )}

            {/* Step: Fetching */}
            {step === "fetching" && (
              <div className="flex flex-col items-center gap-4 py-8">
                <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                <p className="text-sm text-text-secondary">Fetching your accounts...</p>
              </div>
            )}

            {/* Step: Done */}
            {step === "done" && (
              <div className="space-y-4">
                <div className="text-center py-2">
                  <Icon name="check" size="lg" className="text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-text-primary">
                    Found {fetchedAccounts.length} account{fetchedAccounts.length !== 1 ? "s" : ""}
                  </p>
                </div>
                {fetchedAccounts.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {fetchedAccounts.map((acct) => (
                      <div key={acct.id} className="flex items-center justify-between p-3 bg-surface-2 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-text-primary">{acct.name}</p>
                          <p className="text-xs text-text-secondary">{acct.institution}</p>
                        </div>
                        <p className="text-sm font-semibold text-text-primary">
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: acct.currency, maximumFractionDigits: 0 }).format(acct.balance)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  onClick={handleImportAccounts}
                  disabled={fetchedAccounts.length === 0}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all"
                >
                  Import {fetchedAccounts.length} Account{fetchedAccounts.length !== 1 ? "s" : ""}
                </button>
              </div>
            )}

            {/* Step: Error */}
            {step === "error" && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <Icon name="warning" size="sm" className="text-red-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-300">Connection Error</p>
                    <p className="text-xs text-red-400/80 mt-1">{error}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setStep("idle"); setError(""); }}
                    className="flex-1 py-3 bg-surface-2 border border-white/10 hover:border-white/20 text-text-primary text-sm font-semibold rounded-xl transition-all"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-text-secondary text-sm font-semibold rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
}

function mapAccountNature(nature: string): Account["type"] {
  switch (nature?.toLowerCase()) {
    case "account":
    case "checking":
      return "checking";
    case "savings":
    case "debit_card":
      return "savings";
    case "credit_card":
    case "card":
      return "checking";
    case "bonus":
    case "insurance":
    case "investment":
      return "investment";
    default:
      return "checking";
  }
}
