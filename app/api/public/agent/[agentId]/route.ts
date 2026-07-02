import { NextRequest, NextResponse } from "next/server";
import { getAgentByPublicId } from "@/lib/db";

function withCors(res: NextResponse) {
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return res;
}

export async function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { agentId: string } }
) {
  const agent = getAgentByPublicId(params.agentId);
  if (!agent) {
    return withCors(NextResponse.json({ error: "Agent not found" }, { status: 404 }));
  }

  return withCors(
    NextResponse.json({
      name: agent.name,
      welcomeMessage: agent.welcome_message,
      primaryColor: agent.primary_color,
      avatarEmoji: agent.avatar_emoji,
      quickReplies: JSON.parse(agent.quick_replies || "[]"),
    })
  );
}
