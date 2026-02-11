import type { Asset } from "@/lib/mockData";
import type { ValuationResult } from "./index";

export async function getPropertyValuation(asset: Asset): Promise<ValuationResult> {
  // AI estimation
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "valuation-hint",
        description: `${asset.name} property${asset.location ? ` at ${asset.location}` : ""}${asset.notes ? `, ${asset.notes}` : ""}`,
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
