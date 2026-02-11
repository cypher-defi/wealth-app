import { NextRequest, NextResponse } from "next/server";
import {
  parseAssetDescription,
  getAllocationAdvice,
  simulateScenario,
  getValuationHint,
} from "@/utils/ai";

export async function POST(request: NextRequest) {
  const { action, ...params } = await request.json();

  try {
    switch (action) {
      case "parse-asset": {
        const result = await parseAssetDescription(params.description);
        return NextResponse.json({ asset: result });
      }
      case "allocation-advice": {
        const advice = await getAllocationAdvice(params.portfolio);
        return NextResponse.json({ advice });
      }
      case "simulate": {
        const result = await simulateScenario(
          params.scenario,
          params.portfolio
        );
        return NextResponse.json({ simulation: result });
      }
      case "valuation-hint": {
        const hint = await getValuationHint(params.description);
        return NextResponse.json({ hint });
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
