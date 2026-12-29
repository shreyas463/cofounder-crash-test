import { NextResponse } from "next/server";
import { getSession, joinSession, roleForToken } from "@/lib/game";
import { overLimit } from "@/lib/rate-limit";
import { cleanText, clientIp, readToken } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) {
    return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  }
  const ip = clientIp(request);
  if (await overLimit(`join:${ip}`, 20, 60 * 60)) {
    return NextResponse.json({ error: "Too many join attempts. Try again later." }, { status: 429 });
  }

  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Crash test not found." }, { status: 404 });

  const existing = roleForToken(session, readToken(request));
  if (existing) {
    return NextResponse.json({ error: "You are already in this crash test.", statusRole: existing }, { status: 409 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid request." }, { status: 400 });
  }
  const data = body as { name?: unknown; inviteCode?: unknown };
  const name = cleanText(data.name, 24);
  const inviteCode = typeof data.inviteCode === "string" ? data.inviteCode.trim().toUpperCase() : "";
  if (!name) return NextResponse.json({ error: "Enter a display name, 24 characters max." }, { status: 400 });
  if (inviteCode !== session.invite_code) {
    return NextResponse.json({ error: "That invite link is not valid." }, { status: 403 });
  }

  const joined = await joinSession(session, name);
  if ("error" in joined) return NextResponse.json({ error: joined.error }, { status: joined.status });
  return NextResponse.json({ id: session.id, token: joined.token, role: "b" });
}
