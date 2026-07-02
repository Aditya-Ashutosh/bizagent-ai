import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAgentByUserId, listConversationsForAgent, getAnalytics } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  if (!agent) return NextResponse.json({ conversations: [], analytics: null });

  const conversations = listConversationsForAgent(agent.id);
  const analytics = getAnalytics(agent.id);
  return NextResponse.json({ conversations, analytics, agent });
}
