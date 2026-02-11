import { NextRequest, NextResponse } from "next/server";
import { getExchangeRates, convertCurrency } from "@/utils/currency";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get("base") || "USD";
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const amount = searchParams.get("amount");

  try {
    const rates = await getExchangeRates(base);

    if (from && to && amount) {
      const converted = convertCurrency(Number(amount), from, to, rates);
      return NextResponse.json({ from, to, amount: Number(amount), converted, rates });
    }

    return NextResponse.json({ base, rates });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
