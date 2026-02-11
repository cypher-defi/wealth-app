"use client";

import { Icon as IconifyIcon, addCollection } from "@iconify/react";
import solarIcons from "@iconify-json/solar/icons.json";
import cryptoIcons from "@iconify-json/cryptocurrency/icons.json";
import streamlineIcons from "@iconify-json/streamline/icons.json";

/* Bundle icon sets locally — no runtime API calls */
addCollection(solarIcons);
addCollection(cryptoIcons);
addCollection(streamlineIcons);

const iconMap = {
  // Asset types — Streamline for cars/watches/properties, Solar for others
  bank: "solar:bank-bold-duotone",
  property: "streamline:home-3-solid",
  car: "streamline:car-taxi-1-solid",
  watch: "streamline:computer-smart-watch-1-device-timepiece-cirle-computer-electronics-face-blank-watch-smart",
  crypto: "cryptocurrency:btc",
  investment: "solar:graph-up-bold-duotone",
  luxury: "streamline:diamond-2-solid",
  building: "streamline:building-2-solid",
  cash: "solar:wallet-money-bold-duotone",
  equities: "solar:chart-2-bold-duotone",
  // Currencies
  usd: "cryptocurrency:usd",
  eur: "cryptocurrency:eur",
  gbp: "cryptocurrency:gbp",
  aed: "solar:globe-bold-duotone",
  aud: "solar:globe-bold-duotone",
  // Navigation
  dashboard: "solar:chart-square-bold-duotone",
  charts: "solar:chart-bold-duotone",
  wallet: "solar:wallet-bold-duotone",
  assets: "solar:box-bold-duotone",
  calendar: "solar:calendar-bold-duotone",
  messages: "solar:chat-round-dots-bold-duotone",
  settings: "solar:settings-bold-duotone",
  map: "solar:map-bold-duotone",
  scenarios: "solar:tuning-square-2-bold-duotone",
  insights: "solar:lightbulb-bolt-bold-duotone",
  reports: "solar:document-text-bold-duotone",
  // UI
  bell: "solar:bell-bold-duotone",
  search: "solar:magnifer-bold-duotone",
  chevronDown: "solar:alt-arrow-down-linear",
  chevronRight: "solar:alt-arrow-right-linear",
  plus: "solar:add-circle-bold-duotone",
  more: "solar:menu-dots-bold",
  arrowUp: "solar:arrow-up-bold",
  arrowDown: "solar:arrow-down-bold",
  refresh: "solar:refresh-bold-duotone",
  download: "solar:download-bold-duotone",
  export: "solar:export-bold-duotone",
  filter: "solar:filter-bold-duotone",
  close: "solar:close-circle-bold-duotone",
  check: "solar:check-circle-bold-duotone",
  info: "solar:info-circle-bold-duotone",
  warning: "solar:danger-triangle-bold-duotone",
  globe: "solar:globe-bold-duotone",
  shield: "solar:shield-bold-duotone",
  users: "solar:users-group-rounded-bold-duotone",
  link: "solar:link-bold-duotone",
  moon: "solar:moon-bold-duotone",
  sun: "solar:sun-2-bold-duotone",
  activity: "solar:pulse-2-bold-duotone",
  landmark: "solar:buildings-bold-duotone",
  debt: "solar:card-recive-bold-duotone",
  pdf: "solar:file-text-bold-duotone",
} as const;

export type IconName = keyof typeof iconMap;

const sizeMap = {
  xs: 14,
  sm: 18,
  md: 24,
  lg: 32,
  xl: 40,
};

interface IconProps {
  name: IconName;
  size?: keyof typeof sizeMap;
  className?: string;
}

export function Icon({ name, size = "md", className }: IconProps) {
  return (
    <IconifyIcon
      icon={iconMap[name]}
      width={sizeMap[size]}
      height={sizeMap[size]}
      className={className}
    />
  );
}

export const currencySymbols: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "د.إ",
  AUD: "A$",
};

export function formatCurrency(
  amount: number,
  currency = "USD",
  compact = false
): string {
  if (compact) {
    const sym = currencySymbols[currency] || "$";
    if (Math.abs(amount) >= 1_000_000)
      return `${sym}${(amount / 1_000_000).toFixed(2)}M`;
    if (Math.abs(amount) >= 1_000)
      return `${sym}${(amount / 1_000).toFixed(0)}k`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
