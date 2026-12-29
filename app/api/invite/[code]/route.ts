import { NextResponse } from "next/server";
import { getSessionByInvite } from "@/lib/game";
import { getPack } from "@/lib/scenarios";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const invite = code.trim().toUpperCase();
  if (!/^[A-Z0-9]{8}$/.test(invite)) {
    return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  }
  const session = await getSessionByInvite(invite);
  if (!session) return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  const pack = getPack(session.pack_id);
  return NextResponse.json({
    id: session.id,
    inviteCode: session.invite_code,
    packName: pack?.name ?? session.pack_id,
    scenarioCount: pack?.scenarios.length ?? 0,
    startupName: session.startup_name,
    playerAName: session.player_a_name,
    playerBJoined: Boolean(session.player_b_name),
    playerBName: session.player_b_name,
  });
}
