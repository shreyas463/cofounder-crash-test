import { NextResponse } from "next/server";
import { getSession, roleForToken, saveAnswer } from "@/lib/game";
import { overLimit } from "@/lib/rate-limit";
import { clientIp, readToken } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) {
    return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  }
  if (await overLimit(`answer:${clientIp(request)}`, 80, 10 * 60)) {
    return NextResponse.json({ error: "Slow down a second." }, { status: 429 });
  }
  const token = readToken(request);
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Crash test not found." }, { status: 404 });
  const role = roleForToken(session, token);
  if (!role) return NextResponse.json({ error: "This device is not in the crash test." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid request." }, { status: 400 });
  }
  const data = body as { scenarioId?: unknown; choice?: unknown; prediction?: unknown };
  if (typeof data.scenarioId !== "string" || typeof data.choice !== "string" || typeof data.prediction !== "string") {
    return NextResponse.json({ error: "Answer both parts of the scenario." }, { status: 400 });
  }
  if (data.scenarioId.length > 40 || data.choice.length > 40 || data.prediction.length > 40) {
    return NextResponse.json({ error: "That answer is not valid." }, { status: 400 });
  }

  const saved = await saveAnswer({
    session,
    role,
    scenarioId: data.scenarioId,
    choice: data.choice,
    prediction: data.prediction,
  });
  if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: saved.status });
  return NextResponse.json({ ok: true });
}
