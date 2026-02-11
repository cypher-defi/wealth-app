import type { Asset } from "@/lib/mockData";

interface ParsedAsset {
  name?: string;
  type?: Asset["type"];
  estimatedValue?: number;
  currency?: string;
  location?: string;
  notes?: string;
}

export async function parseAsset(description: string): Promise<ParsedAsset | null> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "parse-asset", description }),
  });
  const data = await res.json();

  if (!data.asset) return null;

  const a = data.asset;
  const validTypes: Asset["type"][] = ["property", "car", "watch", "crypto", "investment", "other"];
  const type = validTypes.includes(a.type) ? a.type : "other";

  return {
    name: a.name || undefined,
    type,
    estimatedValue: a.estimatedValue ? Number(a.estimatedValue) : undefined,
    currency: a.currency || "USD",
    location: a.location || undefined,
    notes: a.notes || undefined,
  };
}
