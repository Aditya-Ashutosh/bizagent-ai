import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAgentByUserId, updateAgent } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  return NextResponse.json({ agent });
}

const ALLOWED_FIELDS = [
  "name",
  "tone",
  "welcome_message",
  "primary_color",
  "avatar_emoji",
  "handover_enabled",
  "quick_replies",
];

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const agent = getAgentByUserId(user.id);
  if (!agent) return NextResponse.json({ error: "No agent found" }, { status: 404 });

  const body = await req.json();
  const fields: Record<string, any> = {};
  for (const key of ALLOWED_FIELDS) {
    if (key in body) {
      fields[key] =
        key === "handover_enabled"
          ? (body[key] ? 1 : 0)
          : key === "quick_replies"
          ? JSON.stringify(body[key] || [])
          : body[key];
    }
  }

  const updated = updateAgent(agent.id, fields);
  return NextResponse.json({ agent: updated });
}
