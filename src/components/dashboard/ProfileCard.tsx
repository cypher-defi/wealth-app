"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export function ProfileCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="lg:col-span-7 bg-surface rounded-3xl p-6 shadow-sm border border-white/6 flex items-center justify-between"
    >
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xl font-bold overflow-hidden">
          TC
        </div>
        <div>
          <h3 className="text-lg font-bold text-text-primary">Thomas Carpentier</h3>
          <p className="text-sm text-text-secondary">Portfolio Manager</p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/assets"
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-full shadow-lg shadow-blue-600/20 transition-all text-center"
        >
          Add Asset
        </Link>
        <Link
          href="/reports"
          className="px-6 py-2.5 bg-surface-2 border border-white/10 hover:border-white/20 text-text-secondary text-sm font-semibold rounded-full transition-all text-center"
        >
          Export
        </Link>
      </div>
    </motion.div>
  );
}
