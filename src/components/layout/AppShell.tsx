"use client";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface AppShellProps {
  title: string;
  children: React.ReactNode;
}

export function AppShell({ title, children }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden text-text-secondary selection:bg-blue-500/20 selection:text-blue-400">
      <Sidebar />
      <main className="flex-1 flex flex-col h-full overflow-y-auto bg-background relative">
        <Header title={title} />
        <div className="px-8 pb-8 space-y-8 max-w-[1600px]">{children}</div>
      </main>
    </div>
  );
}
