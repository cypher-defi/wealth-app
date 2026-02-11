const CACHE_TTL = 60 * 60 * 1000; // 1 hour

let ratesCache: { rates: Record<string, number>; timestamp: number } | null =
  null;

export async function getExchangeRates(
  base = "USD"
): Promise<Record<string, number>> {
  if (ratesCache && Date.now() - ratesCache.timestamp < CACHE_TTL) {
    return ratesCache.rates;
  }

  const apiKey = process.env.EXCHANGE_RATES_API_KEY;
  const url = apiKey
    ? `https://api.exchangeratesapi.io/v1/latest?access_key=${apiKey}&base=${base}`
    : `https://open.er-api.com/v6/latest/${base}`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    const rates = data.rates || {};
    ratesCache = { rates, timestamp: Date.now() };
    return rates;
  } catch {
    return { USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, AUD: 1.53 };
  }
}

export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>
): number {
  if (from === to) return amount;
  const fromRate = rates[from] || 1;
  const toRate = rates[to] || 1;
  return (amount / fromRate) * toRate;
}
