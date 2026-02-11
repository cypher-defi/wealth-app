import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { type, name } = await request.json();

  try {
    if (type === "watch") {
      return await handleWatchValuation(name);
    }

    return NextResponse.json({ error: "Unsupported valuation type" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Valuation failed" },
      { status: 500 }
    );
  }
}

async function handleWatchValuation(name: string) {
  const apiKey = process.env.WATCH_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ value: 0, error: "WATCH_API_KEY not configured" });
  }

  const res = await fetch(
    `https://api.thewatchapi.com/v1/watches/search?q=${encodeURIComponent(name)}`,
    {
      headers: { Authorization: `Bearer ${apiKey}` },
    }
  );

  if (!res.ok) {
    return NextResponse.json({ value: 0, error: `Watch API returned ${res.status}` });
  }

  const data = await res.json();
  const watch = data.results?.[0];
  if (!watch?.market_value) {
    return NextResponse.json({ value: 0, error: "No valuation found" });
  }

  return NextResponse.json({
    value: watch.market_value,
    currency: watch.currency || "USD",
    source: "thewatchapi",
  });
}
