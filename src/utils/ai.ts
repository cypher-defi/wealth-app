export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function queryAI(messages: AIMessage[]): Promise<string> {
  const provider = process.env.AI_PROVIDER || "anthropic";
  const apiKey = process.env.AI_API_KEY;

  if (!apiKey) {
    throw new Error("AI is not configured. Please add AI_API_KEY to .env.local");
  }

  if (provider === "anthropic") {
    return queryAnthropic(messages, apiKey);
  }

  // OpenAI-compatible (grok, openai)
  return queryOpenAICompatible(messages, apiKey, provider);
}

async function queryAnthropic(messages: AIMessage[], apiKey: string): Promise<string> {
  const model = process.env.AI_MODEL || "claude-sonnet-4-5-20250929";

  // Separate system message from conversation messages
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const conversationMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role, content: m.content }));

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: systemMessage,
      messages: conversationMessages,
    }),
  });

  const data = await res.json();

  if (data.error) {
    throw new Error(data.error.message || "Anthropic API error");
  }

  const text = data.content?.[0]?.text;
  if (!text) {
    throw new Error("No response from AI");
  }

  return text;
}

async function queryOpenAICompatible(
  messages: AIMessage[],
  apiKey: string,
  provider: string,
): Promise<string> {
  const endpoint =
    provider === "grok"
      ? "https://api.x.ai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";

  const model =
    process.env.AI_MODEL || (provider === "grok" ? "grok-3-mini" : "gpt-4o-mini");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.7 }),
  });

  const data = await res.json();

  if (data.error) {
    throw new Error(
      typeof data.error === "string" ? data.error : data.error.message || "AI API error",
    );
  }

  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("No response from AI");
  }

  return text;
}

export async function parseAssetDescription(description: string) {
  const systemPrompt = `You are the Fino AI Asset Whisperer. Parse natural language asset descriptions into structured data. Return ONLY valid JSON with these fields: { "name": string, "type": "property"|"car"|"watch"|"crypto"|"investment"|"other", "estimatedValue": number, "currency": "USD"|"EUR"|"GBP"|"AED"|"AUD", "location": string|null, "notes": string|null }. Do not include any text outside the JSON object.`;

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
  const systemPrompt = `You are the Fino Valuation Analyst. Given an asset description, estimate its current market value. Return ONLY valid JSON: { "estimatedValue": number, "currency": "USD"|"EUR"|"GBP"|"AED"|"AUD", "reasoning": "short explanation" }. Do not include any text outside the JSON object.`;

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
  portfolio: Record<string, number>,
) {
  const systemPrompt = `You are the Fino Scenario Simulator. Given a hypothetical market event and a portfolio, estimate the impact on net worth. Provide estimated % change for each asset category and overall net worth. Return ONLY valid JSON: { "overall_impact_pct": number, "category_impacts": { [category]: number }, "summary": string }. Do not include any text outside the JSON object.`;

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
