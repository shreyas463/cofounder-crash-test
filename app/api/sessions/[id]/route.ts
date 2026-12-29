import { NextResponse } from "next/server";
import { getSession, viewSession } from "@/lib/game";
import { readToken } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) {
    return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  }
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  const view = await viewSession(session, readToken(request));
  return NextResponse.json(view, { headers: { "cache-control": "no-store" } });
}
