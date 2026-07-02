import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getAgentByUserId,
  listKbDocuments,
  addKbDocument,
  deleteKbDocument,
} from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  if (!agent) return NextResponse.json({ docs: [] });
  return NextResponse.json({ docs: listKbDocuments(agent.id) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  if (!agent) return NextResponse.json({ error: "No agent found" }, { status: 404 });

  const { title, content } = await req.json();
  if (!content || !content.trim()) {
    return NextResponse.json({ error: "Content can't be empty." }, { status: 400 });
  }

  const id = addKbDocument(agent.id, title || "Manual entry", content, "manual");
  return NextResponse.json({ id, docs: listKbDocuments(agent.id) });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  if (!agent) return NextResponse.json({ error: "No agent found" }, { status: 404 });

  const { id } = await req.json();
  deleteKbDocument(id, agent.id);
  return NextResponse.json({ docs: listKbDocuments(agent.id) });
}
