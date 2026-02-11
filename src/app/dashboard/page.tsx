"use client";

import { AppShell } from "@/components/layout/AppShell";
import { NetWorthCard } from "@/components/dashboard/NetWorthCard";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { StatsRow } from "@/components/dashboard/StatsRow";
import { TopAssets } from "@/components/dashboard/TopAssets";
import { AllocationDonut } from "@/components/charts/AllocationDonut";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { IncomeBarChart } from "@/components/charts/IncomeBarChart";
import {
  useWealthStore,
  useTotals,
  useAllocation,
  netWorthHistory,
} from "@/lib/store";
import { convertCurrency } from "@/utils/currency";
import { formatCurrency } from "@/icons";

export default function DashboardPage() {
  const { netWorth, liquid, illiquid, debt } = useTotals();
  const allocationBreakdown = useAllocation();
  const assets = useWealthStore((s) => s.assets);
  const monthlyIncome = useWealthStore((s) => s.monthlyIncome);
  const rates = useWealthStore((s) => s.exchangeRates);
  const base = useWealthStore((s) => s.baseCurrency);

  /* convert all asset values to base currency for correct sorting */
  const assetsInBase = assets.map((a) => ({
    ...a,
    valueInBase: convertCurrency(a.value, a.currency, base, rates),
  }));
  const maxAssetValue = Math.max(...assetsInBase.map((a) => a.valueInBase), 0);

  return (
    <AppShell title="Overview">
      {/* Top: Balance + Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <NetWorthCard
          netWorth={netWorth}
          percentOfGoal={Math.round((netWorth / 5_000_000) * 100)}
        />
        <ProfileCard />
      </div>

      {/* Stats Row */}
      <StatsRow liquid={liquid} illiquid={illiquid} debt={debt} />

      {/* Complex Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Top Assets */}
        <TopAssets assets={assetsInBase} maxValue={maxAssetValue} baseCurrency={base} />

        {/* Right: Charts */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AllocationDonut data={allocationBreakdown} />
            <PerformanceChart data={netWorthHistory} />
          </div>
          <IncomeBarChart data={monthlyIncome} />
        </div>
      </div>
    </AppShell>
  );
}
