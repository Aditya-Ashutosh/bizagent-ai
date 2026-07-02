import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getAgentByUserId,
  getConversation,
  listMessages,
  touchConversation,
} from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  const conversation = getConversation(params.id);

  if (!conversation || conversation.agent_id !== agent?.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const messages = listMessages(params.id);
  return NextResponse.json({ conversation, messages });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  const conversation = getConversation(params.id);

  if (!conversation || conversation.agent_id !== agent?.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { status } = await req.json();
  const fields: any = { status };
  if (status === "resolved") fields.resolved = 1;
  if (status === "escalated") fields.escalated = 1;

  touchConversation(params.id, fields);
  return NextResponse.json({ ok: true });
}
