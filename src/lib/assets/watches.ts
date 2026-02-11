import type { Asset } from "@/lib/mockData";
import type { ValuationResult } from "./index";

export async function getWatchValuation(asset: Asset): Promise<ValuationResult> {
  // Try TheWatchAPI via our server-side route
  try {
    const res = await fetch("/api/valuation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "watch", name: asset.name }),
    });
    const data = await res.json();
    if (data.value && data.value > 0) {
      return {
        value: data.value,
        currency: data.currency || asset.currency,
        source: "api",
        confidence: "high",
      };
    }
  } catch {
    // fall through to AI
  }

  // Fallback: AI estimation
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "valuation-hint",
        description: `${asset.name} watch${asset.notes ? `, ${asset.notes}` : ""}`,
      }),
    });
    const data = await res.json();
    if (data.hint?.estimatedValue) {
      return {
        value: data.hint.estimatedValue,
        currency: data.hint.currency || asset.currency,
        source: "ai",
        confidence: "medium",
      };
    }
  } catch {
    // fall through to manual
  }

  return { value: asset.value, currency: asset.currency, source: "manual", confidence: "low" };
}
