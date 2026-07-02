import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createUser, getUserByEmail, createAgent } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password, businessName } = await req.json();

  if (!email || !password || password.length < 8) {
    return NextResponse.json(
      { error: "Enter a valid email and a password of at least 8 characters." },
      { status: 400 }
    );
  }

  if (getUserByEmail(email)) {
    return NextResponse.json(
      { error: "An account with that email already exists." },
      { status: 409 }
    );
  }

  const hash = await bcrypt.hash(password, 10);
  const userId = createUser(email, hash);
  createAgent(userId, businessName ? `${businessName} Support` : "Support Agent");

  await setSessionCookie(userId);
  return NextResponse.json({ ok: true });
}
