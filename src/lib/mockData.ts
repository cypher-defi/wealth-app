export interface Account {
  id: string;
  name: string;
  institution: string;
  type: "checking" | "savings" | "investment" | "crypto";
  balance: number;
  currency: string;
  country: string;
  lastSync: string;
}

export interface Asset {
  id: string;
  name: string;
  type: "property" | "car" | "watch" | "crypto" | "investment" | "other";
  value: number;
  currency: string;
  location?: string;
  country?: string;
  lat?: number;
  lng?: number;
  purchaseDate?: string;
  purchasePrice?: number;
  notes?: string;
}

export interface Liability {
  id: string;
  name: string;
  type: "mortgage" | "loan" | "credit";
  balance: number;
  currency: string;
  interestRate: number;
  monthlyPayment: number;
}

export const accounts: Account[] = [
  {
    id: "1",
    name: "Everyday Account",
    institution: "CommBank",
    type: "checking",
    balance: 24500,
    currency: "AUD",
    country: "AU",
    lastSync: "2026-02-10",
  },
  {
    id: "2",
    name: "HSBC Savings",
    institution: "HSBC",
    type: "savings",
    balance: 32000,
    currency: "GBP",
    country: "UK",
    lastSync: "2026-02-10",
  },
  {
    id: "3",
    name: "Boursorama Vie",
    institution: "Boursorama",
    type: "savings",
    balance: 47800,
    currency: "EUR",
    country: "FR",
    lastSync: "2026-02-09",
  },
  {
    id: "4",
    name: "Emirates NBD",
    institution: "Emirates NBD",
    type: "checking",
    balance: 185000,
    currency: "AED",
    country: "AE",
    lastSync: "2026-02-10",
  },
  {
    id: "5",
    name: "Vanguard ETF Portfolio",
    institution: "Vanguard",
    type: "investment",
    balance: 420000,
    currency: "USD",
    country: "US",
    lastSync: "2026-02-10",
  },
  {
    id: "6",
    name: "Interactive Brokers",
    institution: "IBKR",
    type: "investment",
    balance: 156000,
    currency: "USD",
    country: "US",
    lastSync: "2026-02-10",
  },
  {
    id: "7",
    name: "Bitcoin Wallet",
    institution: "Ledger",
    type: "crypto",
    balance: 87500,
    currency: "USD",
    country: "—",
    lastSync: "2026-02-10",
  },
];

export const assets: Asset[] = [
  {
    id: "a1",
    name: "Dubai Marina Villa",
    type: "property",
    value: 950000,
    currency: "USD",
    location: "Dubai Marina, UAE",
    country: "AE",
    lat: 25.08,
    lng: 55.14,
    purchaseDate: "2022-06-15",
    purchasePrice: 820000,
  },
  {
    id: "a2",
    name: "Paris Apartment",
    type: "property",
    value: 385000,
    currency: "EUR",
    location: "Le Marais, Paris",
    country: "FR",
    lat: 48.857,
    lng: 2.362,
    purchaseDate: "2019-03-01",
    purchasePrice: 340000,
  },
  {
    id: "a3",
    name: "Porsche 911 Turbo S",
    type: "car",
    value: 145000,
    currency: "USD",
    location: "Dubai, UAE",
    country: "AE",
    lat: 25.2,
    lng: 55.27,
    purchaseDate: "2023-01-10",
    purchasePrice: 185000,
  },
  {
    id: "a4",
    name: "Range Rover Sport",
    type: "car",
    value: 68000,
    currency: "GBP",
    location: "London, UK",
    country: "UK",
    lat: 51.507,
    lng: -0.1278,
    purchaseDate: "2024-05-20",
    purchasePrice: 82000,
  },
  {
    id: "a5",
    name: "Rolex Daytona Platinum",
    type: "watch",
    value: 45000,
    currency: "USD",
    purchaseDate: "2021-11-01",
    purchasePrice: 38000,
  },
  {
    id: "a6",
    name: "Patek Philippe Nautilus",
    type: "watch",
    value: 125000,
    currency: "USD",
    purchaseDate: "2020-07-15",
    purchasePrice: 95000,
  },
];

export const liabilities: Liability[] = [
  {
    id: "l1",
    name: "Dubai Villa Mortgage",
    type: "mortgage",
    balance: 180000,
    currency: "USD",
    interestRate: 4.25,
    monthlyPayment: 2800,
  },
  {
    id: "l2",
    name: "Paris Apartment Loan",
    type: "mortgage",
    balance: 41000,
    currency: "EUR",
    interestRate: 1.85,
    monthlyPayment: 1200,
  },
];

export const netWorthHistory = [
  { month: "Mar", value: 1950000 },
  { month: "Apr", value: 2010000 },
  { month: "May", value: 1980000 },
  { month: "Jun", value: 2050000 },
  { month: "Jul", value: 2120000 },
  { month: "Aug", value: 2180000 },
  { month: "Sep", value: 2150000 },
  { month: "Oct", value: 2250000 },
  { month: "Nov", value: 2350000 },
  { month: "Dec", value: 2400000 },
  { month: "Jan", value: 2430000 },
  { month: "Feb", value: 2470350 },
];

export const monthlyIncome = [
  { month: "Jan", amount: 12400 },
  { month: "Feb", amount: 15800 },
  { month: "Mar", amount: 13200 },
  { month: "Apr", amount: 18500 },
  { month: "May", amount: 10200 },
  { month: "Jun", amount: 8500 },
  { month: "Jul", amount: 14200 },
  { month: "Aug", amount: 12800 },
  { month: "Sep", amount: 16500 },
  { month: "Oct", amount: 15200 },
  { month: "Nov", amount: 19000 },
  { month: "Dec", amount: 21000 },
];

export function calcTotals() {
  const liquidAccounts = accounts.reduce((s, a) => s + a.balance, 0);
  const illiquidAssets = assets.reduce((s, a) => s + a.value, 0);
  const totalDebt = liabilities.reduce((s, l) => s + l.balance, 0);
  const netWorth = liquidAccounts + illiquidAssets - totalDebt;

  return {
    netWorth,
    liquid: liquidAccounts,
    illiquid: illiquidAssets,
    debt: totalDebt,
  };
}

export const allocationBreakdown = [
  { category: "Real Estate", value: 1335000, color: "#2F54EB" },
  { category: "Equities", value: 576000, color: "#22C55E" },
  { category: "Cash", value: 289300, color: "#F59E0B" },
  { category: "Luxury", value: 383000, color: "#A855F7" },
  { category: "Crypto", value: 87500, color: "#EF4444" },
];
