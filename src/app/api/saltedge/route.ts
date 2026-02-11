import { NextRequest, NextResponse } from "next/server";
import {
  createCustomer,
  createConnectSession,
  listConnections,
  listAccounts,
} from "@/utils/saltEdge";

export async function POST(request: NextRequest) {
  const { action, ...params } = await request.json();

  try {
    switch (action) {
      case "create-customer": {
        const result = await createCustomer(params.identifier);
        return NextResponse.json(result);
      }
      case "connect": {
        const result = await createConnectSession(params.customerId);
        return NextResponse.json(result);
      }
      case "connections": {
        const result = await listConnections(params.customerId);
        return NextResponse.json(result);
      }
      case "accounts": {
        const result = await listAccounts(params.connectionId);
        return NextResponse.json(result);
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
