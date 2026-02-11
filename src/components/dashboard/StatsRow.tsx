"use client";

import { motion } from "framer-motion";
import { Icon, formatCurrency, type IconName } from "@/icons";

interface StatCardProps {
  label: string;
  value: number;
  subtitle: string;
  icon: IconName;
  color: "yellow" | "green" | "blue";
  percent: number;
  delay?: number;
}

const colorClasses = {
  yellow: {
    iconBg: "bg-yellow-500/10 group-hover:bg-yellow-500/20",
    iconText: "text-yellow-400",
    bar: "bg-yellow-400",
    border: "hover:border-yellow-500/20",
  },
  green: {
    iconBg: "bg-emerald-500/10 group-hover:bg-emerald-500/20",
    iconText: "text-emerald-400",
    bar: "bg-emerald-400",
    border: "hover:border-emerald-500/20",
  },
  blue: {
    iconBg: "bg-blue-500/10 group-hover:bg-blue-500/20",
    iconText: "text-blue-400",
    bar: "bg-blue-500",
    border: "hover:border-blue-500/20",
  },
};

function StatCard({
  label,
  value,
  subtitle,
  icon,
  color,
  percent,
  delay = 0,
}: StatCardProps) {
  const c = colorClasses[color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`bg-surface rounded-3xl p-6 shadow-sm border border-white/6 group ${c.border} transition-colors`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${c.iconBg} ${c.iconText} transition-colors`}>
            <Icon name={icon} size="sm" />
          </div>
          <span className="text-sm font-semibold text-text-primary">{label}</span>
        </div>
        <span className="text-lg font-bold text-text-primary truncate ml-2">
          {formatCurrency(value, "USD", true)}
        </span>
      </div>
      <p className="text-xs text-text-secondary mb-3">{subtitle}</p>
      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, delay: delay + 0.2 }}
          className={`${c.bar} h-full rounded-full`}
        />
      </div>
    </motion.div>
  );
}

interface StatsRowProps {
  liquid: number;
  illiquid: number;
  debt: number;
}

export function StatsRow({ liquid, illiquid, debt }: StatsRowProps) {
  const total = liquid + illiquid;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard
        label="Liquid"
        value={liquid}
        subtitle="Cash & Equities"
        icon="refresh"
        color="yellow"
        percent={Math.round((liquid / total) * 100)}
        delay={0.2}
      />
      <StatCard
        label="Illiquid"
        value={illiquid}
        subtitle="Property & Luxury"
        icon="landmark"
        color="green"
        percent={Math.round((illiquid / total) * 100)}
        delay={0.3}
      />
      <StatCard
        label="Debt"
        value={debt}
        subtitle="Mortgages & Loans"
        icon="debt"
        color="blue"
        percent={Math.round((debt / total) * 100)}
        delay={0.4}
      />
    </div>
  );
}
