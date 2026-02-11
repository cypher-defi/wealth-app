"use client";

import { useMemo } from "react";
import { create } from "zustand";
import {
  type Account,
  type Asset,
  type Liability,
  accounts as mockAccounts,
  assets as mockAssets,
  liabilities as mockLiabilities,
  netWorthHistory,
  monthlyIncome as mockMonthlyIncome,
} from "./mockData";
import { convertCurrency } from "@/utils/currency";

/* ─── fallback rates if API hasn't responded yet ─── */
const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.67,
  AUD: 1.53,
};

export type MonthlyIncomeEntry = { month: string; amount: number };

/* ─── state shape ─── */
interface WealthState {
  accounts: Account[];
  assets: Asset[];
  liabilities: Liability[];
  monthlyIncome: MonthlyIncomeEntry[];
  exchangeRates: Record<string, number>;
  baseCurrency: string;

  /* actions */
  addAsset: (asset: Asset) => void;
  updateAsset: (asset: Asset) => void;
  removeAsset: (id: string) => void;
  addAccount: (account: Account) => void;
  setAccounts: (accounts: Account[]) => void;
  setRates: (rates: Record<string, number>) => void;
  setBaseCurrency: (currency: string) => void;
  setMonthlyIncome: (data: MonthlyIncomeEntry[]) => void;
}

export const useWealthStore = create<WealthState>((set) => ({
  accounts: mockAccounts,
  assets: mockAssets,
  liabilities: mockLiabilities,
  monthlyIncome: mockMonthlyIncome,
  exchangeRates: FALLBACK_RATES,
  baseCurrency: process.env.NEXT_PUBLIC_BASE_CURRENCY || "USD",

  addAsset: (asset) =>
    set((s) => ({ assets: [...s.assets, asset] })),

  updateAsset: (asset) =>
    set((s) => ({
      assets: s.assets.map((a) => (a.id === asset.id ? asset : a)),
    })),

  removeAsset: (id) =>
    set((s) => ({ assets: s.assets.filter((a) => a.id !== id) })),

  addAccount: (account) =>
    set((s) => ({ accounts: [...s.accounts, account] })),

  setAccounts: (accounts) => set({ accounts }),

  setRates: (rates) => set({ exchangeRates: rates }),

  setBaseCurrency: (currency) => set({ baseCurrency: currency }),

  setMonthlyIncome: (data) => set({ monthlyIncome: data }),
}));

/* ─── derived selectors (called as hooks) ─── */

function toBase(
  amount: number,
  from: string,
  base: string,
  rates: Record<string, number>,
) {
  if (!amount || isNaN(amount)) return 0;
  return convertCurrency(amount, from, base, rates);
}

export function useTotals() {
  const accounts = useWealthStore((s) => s.accounts);
  const assets = useWealthStore((s) => s.assets);
  const liabilities = useWealthStore((s) => s.liabilities);
  const rates = useWealthStore((s) => s.exchangeRates);
  const base = useWealthStore((s) => s.baseCurrency);

  return useMemo(() => {
    const liquid = accounts.reduce(
      (sum, a) => sum + toBase(a.balance, a.currency, base, rates),
      0,
    );
    const illiquid = assets.reduce(
      (sum, a) => sum + toBase(a.value, a.currency, base, rates),
      0,
    );
    const debt = liabilities.reduce(
      (sum, l) => sum + toBase(l.balance, l.currency, base, rates),
      0,
    );

    return {
      netWorth: liquid + illiquid - debt,
      liquid,
      illiquid,
      debt,
    };
  }, [accounts, assets, liabilities, rates, base]);
}

const TYPE_TO_CATEGORY: Record<string, string> = {
  property: "Real Estate",
  car: "Luxury",
  watch: "Luxury",
  investment: "Equities",
  crypto: "Crypto",
  other: "Other",
};

const ACCOUNT_TYPE_TO_CATEGORY: Record<string, string> = {
  checking: "Cash",
  savings: "Cash",
  investment: "Equities",
  crypto: "Crypto",
};

const CATEGORY_COLORS: Record<string, string> = {
  "Real Estate": "#3B82F6",
  Equities: "#22C55E",
  Cash: "#F59E0B",
  Luxury: "#A855F7",
  Crypto: "#EF4444",
  Other: "#6B7280",
};

export function useAllocation() {
  const accounts = useWealthStore((s) => s.accounts);
  const assets = useWealthStore((s) => s.assets);
  const rates = useWealthStore((s) => s.exchangeRates);
  const base = useWealthStore((s) => s.baseCurrency);

  return useMemo(() => {
    const categories: Record<string, number> = {};

    for (const asset of assets) {
      const cat = TYPE_TO_CATEGORY[asset.type] || "Other";
      const val = toBase(asset.value, asset.currency, base, rates);
      if (val > 0) categories[cat] = (categories[cat] || 0) + val;
    }

    for (const account of accounts) {
      const cat = ACCOUNT_TYPE_TO_CATEGORY[account.type] || "Cash";
      const val = toBase(account.balance, account.currency, base, rates);
      if (val > 0) categories[cat] = (categories[cat] || 0) + val;
    }

    return Object.entries(categories)
      .filter(([, value]) => value > 0 && !isNaN(value))
      .map(([category, value]) => ({
        category,
        value: Math.round(value),
        color: CATEGORY_COLORS[category] || "#6B7280",
      }))
      .sort((a, b) => b.value - a.value);
  }, [accounts, assets, rates, base]);
}

/* re-export static data that doesn't need state management */
export { netWorthHistory };
