"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/icons";
import { useWealthStore, type MonthlyIncomeEntry } from "@/lib/store";
import * as XLSX from "xlsx";

interface ImportIncomeModalProps {
  onClose: () => void;
}

export function ImportIncomeModal({ onClose }: ImportIncomeModalProps) {
  const setMonthlyIncome = useWealthStore((s) => s.setMonthlyIncome);
  const fileRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<MonthlyIncomeEntry[]>([]);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  function parseData(rows: string[][]) {
    const entries: MonthlyIncomeEntry[] = [];
    // Skip header row if present
    const start = rows[0]?.some((c) =>
      /month|date|period/i.test(c)
    )
      ? 1
      : 0;

    for (let i = start; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length < 2) continue;
      const month = String(row[0]).trim();
      const amount = parseFloat(String(row[1]).replace(/[^0-9.-]/g, ""));
      if (month && !isNaN(amount) && amount > 0) {
        entries.push({ month, amount });
      }
    }
    return entries;
  }

  function handleFile(file: File) {
    setError("");
    setFileName(file.name);

    const ext = file.name.split(".").pop()?.toLowerCase();

    if (ext === "csv") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const rows = text
          .split("\n")
          .map((line) => line.split(",").map((c) => c.trim()));
        const entries = parseData(rows);
        if (entries.length === 0) {
          setError(
            'No valid data found. Expected 2 columns: Month, Amount (e.g. "Jan,12400")'
          );
          return;
        }
        setPreview(entries);
      };
      reader.readAsText(file);
    } else if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows: string[][] = XLSX.utils.sheet_to_json(sheet, {
          header: 1,
        });
        const entries = parseData(rows);
        if (entries.length === 0) {
          setError(
            'No valid data found. Expected 2 columns: Month, Amount (e.g. "Jan,12400")'
          );
          return;
        }
        setPreview(entries);
      };
      reader.readAsArrayBuffer(file);
    } else {
      setError("Unsupported file format. Please use .csv, .xlsx, or .xls");
    }
  }

  function handleImport() {
    if (preview.length > 0) {
      setMonthlyIncome(preview);
      onClose();
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div
          className="bg-surface rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/10"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                  <Icon name="download" size="md" className="text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-text-primary">
                  Import Monthly Income
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-text-secondary hover:text-white/70 transition-colors"
              >
                <Icon name="close" size="md" />
              </button>
            </div>

            <p className="text-sm text-text-secondary leading-relaxed">
              Upload a CSV or Excel file with two columns:{" "}
              <span className="text-text-primary font-medium">Month</span> and{" "}
              <span className="text-text-primary font-medium">Amount</span>.
            </p>

            {/* File Drop Zone */}
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-white/10 hover:border-blue-500/30 rounded-2xl p-8 text-center cursor-pointer transition-colors"
            >
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <Icon
                name="export"
                size="lg"
                className="text-white/20 mx-auto mb-3"
              />
              {fileName ? (
                <p className="text-sm text-text-primary font-medium">
                  {fileName}
                </p>
              ) : (
                <p className="text-sm text-text-secondary">
                  Click to select CSV or Excel file
                </p>
              )}
              <p className="text-xs text-text-secondary mt-1">
                .csv, .xlsx, .xls supported
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <Icon
                  name="warning"
                  size="xs"
                  className="text-red-400 mt-0.5"
                />
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            {/* Preview */}
            {preview.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Preview ({preview.length} months)
                </p>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {preview.map((entry, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3 py-2 bg-surface-2 rounded-lg"
                    >
                      <span className="text-sm text-text-secondary">
                        {entry.month}
                      </span>
                      <span className="text-sm font-semibold text-emerald-400">
                        $
                        {entry.amount.toLocaleString("en-US", {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleImport}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all"
                >
                  Import {preview.length} Months
                </button>
              </div>
            )}

            {/* Sample format hint */}
            {preview.length === 0 && !error && (
              <div className="bg-surface-2 rounded-xl p-4">
                <p className="text-xs font-semibold text-text-secondary mb-2">
                  Expected format:
                </p>
                <pre className="text-xs text-text-secondary font-mono leading-relaxed">
                  {`Month,Amount\nJan,12400\nFeb,15800\nMar,13200`}
                </pre>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
}
