export interface ValuationHint {
  estimatedValue: number;
  currency: string;
  reasoning: string;
}

export async function getValuationHint(description: string): Promise<ValuationHint | null> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "valuation-hint", description }),
  });
  const data = await res.json();
  return data.hint || null;
}
