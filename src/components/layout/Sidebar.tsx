"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/icons";

interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  badge?: number;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { label: "Bank", href: "/accounts", icon: "wallet" },
  { label: "Assets", href: "/assets", icon: "assets" },
  { label: "Map", href: "/map", icon: "map" },
  { label: "Scenarios", href: "/scenarios", icon: "scenarios" },
  { label: "Insights", href: "/insights", icon: "insights" },
  { label: "Reports", href: "/reports", icon: "reports" },
  { label: "Settings", href: "/settings", icon: "settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 bg-surface hidden md:flex flex-col h-full border-r border-white/6 shrink-0 z-20">
      {/* Logo */}
      <div className="p-8 flex items-center gap-3">
        <img src="/fino-logo.svg" alt="Fino" className="h-9" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-6 space-y-1 mt-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 px-4 py-3.5 text-sm font-medium rounded-2xl transition-all ${
                isActive
                  ? "text-blue-400 bg-blue-500/10 font-semibold"
                  : "text-white/40 hover:text-white/70 hover:bg-white/4"
              }`}
            >
              <Icon
                name={item.icon}
                size="sm"
                className={isActive ? "text-blue-400" : ""}
              />
              {item.label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
              )}
              {item.badge && (
                <span className="ml-auto bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-6 mt-auto">
        <div className="bg-surface-2 rounded-3xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-500/15 rounded-xl text-blue-400">
              <Icon name="pdf" size="sm" />
            </div>
            <span className="font-semibold text-text-primary text-sm">
              PDF Report
            </span>
          </div>
          <p className="text-xs text-text-secondary mb-4 leading-relaxed">
            Download monthly wealth summary.
          </p>
          <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-full shadow-lg shadow-blue-600/20 transition-all">
            Download
          </button>
        </div>
      </div>
    </aside>
  );
}
