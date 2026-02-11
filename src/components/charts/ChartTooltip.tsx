"use client";

interface TooltipPayload {
  name: string;
  value: number;
  color: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
  valueFormatter?: (v: number) => string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter = (v) => v.toLocaleString(),
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-[#1a2035] border border-white/12 rounded-xl px-3.5 py-2.5 shadow-xl shadow-black/40">
      {label && (
        <p className="text-xs font-semibold text-white/70 mb-1.5">{label}</p>
      )}
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-white/50">{entry.name}:</span>
          <span className="text-white font-bold ml-auto">
            {valueFormatter(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}
