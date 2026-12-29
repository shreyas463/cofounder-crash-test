import { NextResponse } from "next/server";
import { createSession } from "@/lib/game";
import { overLimit } from "@/lib/rate-limit";
import { PACKS } from "@/lib/scenarios";
import { cleanText, clientIp } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (await overLimit(`create:${ip}`, 12, 60 * 60)) {
    return NextResponse.json({ error: "Too many crash tests from this network. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid request." }, { status: 400 });
  }
  const data = body as { name?: unknown; startupName?: unknown; packId?: unknown };
  const name = cleanText(data.name, 24);
  const startupName = data.startupName == null || data.startupName === "" ? null : cleanText(data.startupName, 40);
  const packId = typeof data.packId === "string" ? data.packId : PACKS[0].id;
  if (!name) return NextResponse.json({ error: "Enter a display name, 24 characters max." }, { status: 400 });
  if (data.startupName && !startupName) {
    return NextResponse.json({ error: "Startup name must be 40 characters max." }, { status: 400 });
  }
  if (!PACKS.some((pack) => pack.id === packId)) {
    return NextResponse.json({ error: "Pick a scenario pack." }, { status: 400 });
  }

  const created = await createSession({ name, startupName, packId });
  return NextResponse.json({
    id: created.session.id,
    inviteCode: created.session.invite_code,
    token: created.token,
    role: "a",
  });
}
