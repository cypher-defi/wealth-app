import type { Asset } from "@/lib/mockData";
import { getWatchValuation } from "./watches";
import { getCarValuation } from "./cars";
import { getPropertyValuation } from "./properties";

export interface ValuationResult {
  value: number;
  currency: string;
  source: "api" | "ai" | "manual";
  confidence: "high" | "medium" | "low";
}

export async function getValuation(asset: Asset): Promise<ValuationResult> {
  switch (asset.type) {
    case "watch":
      return getWatchValuation(asset);
    case "car":
      return getCarValuation(asset);
    case "property":
      return getPropertyValuation(asset);
    default:
      return {
        value: asset.value,
        currency: asset.currency,
        source: "manual",
        confidence: "low",
      };
  }
}
