import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getSession, viewSession } from "@/lib/game";

export const dynamic = "force-dynamic";

async function cardFonts() {
  const dir = join(process.cwd(), "app/fonts");
  const [anton, barlow, barlowSemi] = await Promise.all([
    readFile(join(dir, "Anton-Regular.ttf")),
    readFile(join(dir, "Barlow-Regular.ttf")),
    readFile(join(dir, "Barlow-SemiBold.ttf")),
  ]);
  return [
    { name: "Anton", data: anton, weight: 400 as const, style: "normal" as const },
    { name: "Barlow", data: barlow, weight: 400 as const, style: "normal" as const },
    { name: "Barlow", data: barlowSemi, weight: 600 as const, style: "normal" as const },
  ];
}

function nameSize(name: string) {
  if (name.length > 18) return 28;
  if (name.length > 12) return 34;
  return 42;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const session = /^[a-f0-9]{32}$/.test(id) ? await getSession(id) : null;
  const view = session ? await viewSession(session, null) : null;
  const ready = Boolean(view?.bothDone && view.results);
  const hide = Boolean(view?.hideDetails);
  const a = view?.playerA.name ?? "FOUNDER A";
  const b = view?.playerB?.name ?? "FOUNDER B";
  const alignment = view?.results?.alignment ?? 0;
  const mindA = view?.results?.mindA ?? 0;
  const mindB = view?.results?.mindB ?? 0;
  const verdict = view?.results?.verdict ?? "CRASH IN PROGRESS";
  const clash = !ready ? "WAITING FOR IMPACT" : hide ? "DETAILS SEALED" : view?.results?.topClash ? `TOP CLASH  ${view.results.topClash.toUpperCase()}` : "NO CLASH";
  const serial = session ? session.id.slice(0, 8).toUpperCase() : "PENDING";
  const reads = ready ? `${mindA}% ${a.toUpperCase()} READ  ·  ${mindB}% ${b.toUpperCase()} READ` : "READINGS SEALED";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          background: "#07090c",
          color: "#f6f1e6",
          fontFamily: "Barlow",
        }}
      >
        <div style={{ display: "flex", height: 18, background: "repeating-linear-gradient(90deg, #f0b429 0 24px, #111 24px 48px)" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "26px 40px 18px", flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontFamily: "Anton", fontSize: 30, letterSpacing: 2, color: "#f0b429" }}>CRASH REPORT</div>
            <div style={{ display: "flex", fontSize: 18, letterSpacing: 2, color: "#a7b4c2" }}>NO. {serial}</div>
          </div>
          <div style={{ display: "flex", marginTop: 18, gap: 16, alignItems: "stretch" }}>
            <div style={{ display: "flex", flex: 1, flexDirection: "column", border: "3px solid #f0b429", background: "#1a1208", padding: "14px 18px" }}>
              <div style={{ display: "flex", color: "#f0b429", fontSize: 16, letterSpacing: 3 }}>AMBER CORNER</div>
              <div style={{ display: "flex", fontFamily: "Anton", fontSize: nameSize(a), marginTop: 4 }}>{a.toUpperCase()}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", fontFamily: "Anton", fontSize: 30 }}>VS</div>
            <div style={{ display: "flex", flex: 1, flexDirection: "column", border: "3px solid #5ec8ff", background: "#08141c", padding: "14px 18px" }}>
              <div style={{ display: "flex", color: "#5ec8ff", fontSize: 16, letterSpacing: 3 }}>ICE CORNER</div>
              <div style={{ display: "flex", fontFamily: "Anton", fontSize: nameSize(b), marginTop: 4 }}>{b.toUpperCase()}</div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 22, gap: 24, alignItems: "stretch" }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 280 }}>
              <div style={{ display: "flex", fontFamily: "Anton", fontSize: 108, color: "#f0b429", lineHeight: 1 }}>{ready ? `${alignment}%` : "--"}</div>
              <div style={{ display: "flex", color: "#a7b4c2", fontSize: 18, letterSpacing: 2, marginTop: 4 }}>ALIGNMENT</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1, border: "2px solid rgba(240, 180, 41, 0.7)", padding: "16px 20px", justifyContent: "center" }}>
              <div style={{ display: "flex", color: "#f0b429", fontSize: 16, letterSpacing: 3 }}>VERDICT</div>
              <div style={{ display: "flex", fontFamily: "Anton", fontSize: 42, marginTop: 6, lineHeight: 1 }}>{verdict.toUpperCase()}</div>
              <div style={{ display: "flex", marginTop: 12, fontSize: reads.length > 42 ? 16 : 20, color: "#e4dccb" }}>
                {reads}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 18, fontSize: 20, color: "#d7c7a4" }}>{clash}</div>
          <div style={{ display: "flex", marginTop: "auto", color: "#a7b4c2", fontSize: 16, letterSpacing: 2 }}>COLLECTIBLE CRASH REPORT · COFOUNDER CRASH TEST</div>
        </div>
        <div style={{ display: "flex", height: 18, background: "repeating-linear-gradient(90deg, #f0b429 0 24px, #111 24px 48px)" }} />
      </div>
    ),
    { width: 1200, height: 630, fonts: await cardFonts() },
  );
}
