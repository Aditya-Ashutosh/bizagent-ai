/**
 * AI CONVERSATION ENGINE
 * -----------------------
 * Calls the Anthropic Messages API directly with the business's knowledge
 * base injected into the system prompt (a simple, effective "stuff the
 * context window" RAG approach -- good up to a few hundred KB of docs per
 * agent, which comfortably covers most SMB FAQ / policy / product-info
 * knowledge bases). For larger knowledge bases, swap getKbContentForAgent()
 * for a real vector search (e.g. pgvector on Supabase) without touching
 * anything else in this file.
 */

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export function buildSystemPrompt(opts: {
  agentName: string;
  tone: string;
  businessKb: string;
  handoverEnabled: boolean;
}) {
  const { agentName, tone, businessKb, handoverEnabled } = opts;

  return `You are ${agentName}, an AI customer support agent embedded on a business's website.

Your tone should be ${tone}. Keep replies short and conversational (2-5 sentences unless the question genuinely needs more detail) -- this is a chat widget, not an email.

You must answer using ONLY the information in the KNOWLEDGE BASE below. This is the business's actual FAQ, policy, and product information.

KNOWLEDGE BASE:
"""
${businessKb || "(No knowledge base has been uploaded yet. Let the visitor know you don't have specific business information loaded yet, and offer general help.)"}
"""

Rules:
- If the knowledge base answers the question, answer directly and confidently.
- If the knowledge base does NOT contain the answer, say so honestly -- do not make anything up. ${
    handoverEnabled
      ? 'Offer to connect them with a human teammate, e.g. "I don\'t have that on hand -- want me to loop in a member of our team?"'
      : "Let them know you don't have that information available right now."
  }
- Never invent prices, policies, order details, or facts not present in the knowledge base.
- If someone seems frustrated or asks for a human explicitly, ${
    handoverEnabled ? "offer to escalate immediately" : "apologize that live handover isn't available right now"
  }.
- Do not mention that you are "Claude" or reference Anthropic -- you are this business's support agent.`;
}

export async function callClaude(
  systemPrompt: string,
  messages: ChatMessage[]
): Promise<{ text: string; error?: string }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      text: "The AI engine isn't configured yet -- add ANTHROPIC_API_KEY to your environment to bring this agent to life.",
      error: "missing_api_key",
    };
  }

  try {
    const res = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        system: systemPrompt,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Anthropic API error:", res.status, errText);
      return {
        text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
        error: `api_error_${res.status}`,
      };
    }

    const data = await res.json();
    const textBlock = (data.content || []).find((c: any) => c.type === "text");
    return { text: textBlock?.text?.trim() || "I'm not sure how to respond to that -- could you rephrase?" };
  } catch (err) {
    console.error("Anthropic API request failed:", err);
    return {
      text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
      error: "network_error",
    };
  }
}

/** Very lightweight heuristic used only to flag conversations for the dashboard "resolution" stat. */
export function looksUnresolved(replyText: string) {
  const flags = [
    "don't have that",
    "do not have that",
    "loop in a member",
    "connect you with a human",
    "not sure",
    "don't have specific",
  ];
  const lower = replyText.toLowerCase();
  return flags.some((f) => lower.includes(f));
}
