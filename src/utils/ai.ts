export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function queryAI(messages: AIMessage[]): Promise<string> {
  const provider = process.env.AI_PROVIDER || "grok";
  const apiKey = process.env.AI_API_KEY;

  if (!apiKey) {
    return "AI is not configured. Please add your AI_API_KEY to .env.local";
  }

  const endpoint =
    provider === "grok"
      ? "https://api.x.ai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";

  const model = process.env.AI_MODEL || (provider === "grok" ? "grok-3-mini" : "gpt-4o-mini");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.7 }),
  });

  const data = await res.json();
  return data.choices?.[0]?.message?.content || "No response from AI.";
}

export async function parseAssetDescription(description: string) {
  const systemPrompt = `You are the Fino AI Asset Whisperer. Parse natural language asset descriptions into structured data. Return JSON with: { name, type (property|car|watch|crypto|investment|cash|other), estimatedValue, currency, location, notes }`;

  const result = await queryAI([
    { role: "system", content: systemPrompt },
    { role: "user", content: description },
  ]);

  try {
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch {
    return null;
  }
}

export async function getAllocationAdvice(portfolio: {
  liquid: number;
  illiquid: number;
  debt: number;
  categories: Record<string, number>;
}) {
  const systemPrompt = `You are the Fino Allocation Doctor. Analyze the user's wealth allocation and provide concise, actionable insights. Flag overconcentration (>40% in one category), insufficient liquidity (<15%), and high debt ratios (>30%). Be specific and constructive. Return 3-5 bullet points.`;

  return queryAI([
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `Portfolio: Liquid=${portfolio.liquid}, Illiquid=${portfolio.illiquid}, Debt=${portfolio.debt}. Breakdown: ${JSON.stringify(portfolio.categories)}`,
    },
  ]);
}

export async function getValuationHint(description: string) {
  const systemPrompt = `You are the Fino Valuation Analyst. Given an asset description, estimate its current market value. Return JSON: { "estimatedValue": number, "currency": "USD"|"EUR"|"GBP"|"AED"|"AUD", "reasoning": "short explanation" }. Be concise.`;

  const result = await queryAI([
    { role: "system", content: systemPrompt },
    { role: "user", content: description },
  ]);

  try {
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch {
    return null;
  }
}

export async function simulateScenario(
  scenario: string,
  portfolio: Record<string, number>
) {
  const systemPrompt = `You are the Fino Scenario Simulator. Given a hypothetical market event and a portfolio, estimate the impact on net worth. Provide estimated % change for each asset category and overall net worth. Return structured JSON: { overall_impact_pct, category_impacts: { [category]: pct_change }, summary }`;

  const result = await queryAI([
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `Scenario: "${scenario}". Portfolio: ${JSON.stringify(portfolio)}`,
    },
  ]);

  try {
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { summary: result };
  } catch {
    return { summary: result };
  }
}
