import { NextResponse } from "next/server";
import { getSession, roleForToken, setHideDetails } from "@/lib/game";
import { readToken } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) {
    return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  }
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  const role = roleForToken(session, readToken(request));
  if (!role) return NextResponse.json({ error: "Only the founders in this test can change privacy." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid request." }, { status: 400 });
  }
  const hideDetails = Boolean((body as { hideDetails?: unknown }).hideDetails);
  await setHideDetails(session.id, hideDetails);
  return NextResponse.json({ hideDetails });
}
