"use client";

import { Icon } from "@/icons";

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  return (
    <header className="px-8 py-6 flex items-center justify-between sticky top-0 z-10 bg-background/90 backdrop-blur-md">
      <h1 className="text-xl font-semibold text-text-primary tracking-tight">
        {title}
      </h1>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <button className="relative p-2 text-white/40 hover:text-white/70 transition-colors">
            <Icon name="settings" size="sm" />
          </button>
          <button className="relative p-2 text-white/40 hover:text-white/70 transition-colors">
            <Icon name="bell" size="sm" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background" />
          </button>
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm ring-2 ring-surface">
            TC
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-text-primary leading-none">
              Thomas Carpentier
            </p>
            <p className="text-xs text-text-secondary mt-1">Premium Plan</p>
          </div>
          <Icon name="chevronDown" size="xs" className="text-white/40" />
        </div>
      </div>
    </header>
  );
}
