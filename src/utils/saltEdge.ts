const BASE_URL = "https://www.saltedge.com/api/v6";

const headers = {
  "Content-Type": "application/json",
  Accept: "application/json",
  "App-id": process.env.SALTEDGE_APP_ID || "",
  Secret: process.env.SALTEDGE_SECRET || "",
};

export async function createCustomer(identifier: string) {
  const res = await fetch(`${BASE_URL}/customers`, {
    method: "POST",
    headers,
    body: JSON.stringify({ data: { identifier } }),
  });
  return res.json();
}

export async function createConnectSession(customerId: string) {
  const res = await fetch(`${BASE_URL}/connections/connect`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      data: {
        customer_id: customerId,
        consent: {
          scopes: ["holder_info", "accounts", "transactions"],
          from_date: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        },
        attempt: {
          return_to: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/accounts`,
        },
      },
    }),
  });
  return res.json();
}

export async function listConnections(customerId: string) {
  const res = await fetch(
    `${BASE_URL}/connections?customer_id=${customerId}`,
    { headers }
  );
  return res.json();
}

export async function listAccounts(connectionId: string) {
  const res = await fetch(
    `${BASE_URL}/accounts?connection_id=${connectionId}`,
    { headers }
  );
  return res.json();
}

export async function listTransactions(
  connectionId: string,
  accountId: string
) {
  const res = await fetch(
    `${BASE_URL}/transactions?connection_id=${connectionId}&account_id=${accountId}`,
    { headers }
  );
  return res.json();
}
