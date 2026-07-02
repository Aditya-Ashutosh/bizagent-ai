import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAgentByUserId, addKbDocument, listKbDocuments } from "@/lib/db";
import { extractTextFromFile } from "@/lib/kb";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const agent = getAgentByUserId(user.id);
  if (!agent) return NextResponse.json({ error: "No agent found" }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File is too large (10MB max)." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractTextFromFile(buffer, file.name, file.type);

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "Couldn't find any readable text in that file." },
        { status: 400 }
      );
    }

    addKbDocument(agent.id, file.name, text, file.type.includes("pdf") ? "pdf" : "text");
    return NextResponse.json({ docs: listKbDocuments(agent.id) });
  } catch (err) {
    console.error("KB upload error:", err);
    return NextResponse.json(
      { error: "Couldn't process that file. Try a plain text or PDF export." },
      { status: 500 }
    );
  }
}
