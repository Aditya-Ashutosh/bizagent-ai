import { NextRequest, NextResponse } from "next/server";
import {
  getAgentByPublicId,
  getKbContentForAgent,
  createConversation,
  getConversation,
  addMessage,
  listMessages,
  touchConversation,
} from "@/lib/db";
import { buildSystemPrompt, callClaude, looksUnresolved, ChatMessage } from "@/lib/claude";

function withCors(res: NextResponse) {
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return res;
}

export async function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { agentPublicId, message, visitorId, conversationId } = body;

  if (!agentPublicId || !message || !visitorId) {
    return withCors(
      NextResponse.json({ error: "Missing agentPublicId, visitorId, or message." }, { status: 400 })
    );
  }

  const agent = getAgentByPublicId(agentPublicId);
  if (!agent) {
    return withCors(NextResponse.json({ error: "Agent not found." }, { status: 404 }));
  }

  // Reuse or create the conversation thread for multi-turn memory.
  let convoId = conversationId;
  let existing = convoId ? getConversation(convoId) : null;
  if (!existing || existing.agent_id !== agent.id) {
    convoId = createConversation(agent.id, visitorId);
  }

  addMessage(convoId, "user", message);

  const history = listMessages(convoId)
    .slice(-16) // keep the context window reasonable
    .map((m) => ({ role: m.role, content: m.content } as ChatMessage))
    .filter((m) => m.role === "user" || m.role === "assistant");

  const kbContent = getKbContentForAgent(agent.id);
  const systemPrompt = buildSystemPrompt({
    agentName: agent.name,
    tone: agent.tone,
    businessKb: kbContent,
    handoverEnabled: !!agent.handover_enabled,
  });

  const { text: reply, error } = await callClaude(systemPrompt, history);

  addMessage(convoId, "assistant", reply);

  const unresolved = looksUnresolved(reply);
  touchConversation(convoId, {
    status: unresolved ? "needs_attention" : "open",
    escalated: unresolved && agent.handover_enabled ? 1 : 0,
  });

  return withCors(
    NextResponse.json({
      conversationId: convoId,
      reply,
      offerHandover: unresolved && !!agent.handover_enabled,
      error,
    })
  );
}
