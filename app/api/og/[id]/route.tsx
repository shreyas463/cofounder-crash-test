import { ImageResponse } from "next/og";
import { getSession, viewSession } from "@/lib/game";

export const dynamic = "force-dynamic";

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
  const clash = !hide && view?.results?.topClash ? view.results.topClash : hide ? "DETAILS SEALED" : "WAITING FOR IMPACT";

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
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", height: 18, background: "repeating-linear-gradient(90deg, #f0b429 0 24px, #111 24px 48px)" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "28px 40px 24px", flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#f0b429" }}>CRASH REPORT</div>
            <div style={{ display: "flex", fontSize: 18, letterSpacing: 3, color: "#a7b4c2" }}>COFOUNDER CRASH TEST</div>
          </div>
          <div style={{ display: "flex", marginTop: 22, gap: 16 }}>
            <div style={{ display: "flex", flex: 1, flexDirection: "column", border: "3px solid #f0b429", background: "#1a1208", padding: "16px 18px" }}>
              <div style={{ display: "flex", color: "#f0b429", fontSize: 16, letterSpacing: 3 }}>AMBER CORNER</div>
              <div style={{ display: "flex", fontSize: 36, marginTop: 6 }}>{a.toUpperCase()}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 28 }}>VS</div>
            <div style={{ display: "flex", flex: 1, flexDirection: "column", border: "3px solid #5ec8ff", background: "#08141c", padding: "16px 18px" }}>
              <div style={{ display: "flex", color: "#5ec8ff", fontSize: 16, letterSpacing: 3 }}>ICE CORNER</div>
              <div style={{ display: "flex", fontSize: 36, marginTop: 6 }}>{b.toUpperCase()}</div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 26, gap: 28, alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 92, color: "#f0b429", lineHeight: 1 }}>{ready ? `${alignment}%` : "--"}</div>
              <div style={{ display: "flex", color: "#a7b4c2", fontSize: 18, letterSpacing: 2, marginTop: 6 }}>ALIGNMENT</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingBottom: 6 }}>
              <div style={{ display: "flex", fontSize: 22, color: "#f6f1e6" }}>{ready ? `${mindA}% ${a.toUpperCase()} READ` : "READINGS SEALED"}</div>
              <div style={{ display: "flex", fontSize: 22, color: "#f6f1e6", marginTop: 6 }}>{ready ? `${mindB}% ${b.toUpperCase()} READ` : ""}</div>
              <div style={{ display: "flex", fontSize: 34, marginTop: 14 }}>{verdict.toUpperCase()}</div>
              <div style={{ display: "flex", marginTop: 10, fontSize: 20, color: "#d7c7a4" }}>TOP CLASH: {clash.toUpperCase()}</div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: "auto", color: "#a7b4c2", fontSize: 16, letterSpacing: 2 }}>COLLECTIBLE CRASH REPORT</div>
        </div>
        <div style={{ display: "flex", height: 18, background: "repeating-linear-gradient(90deg, #f0b429 0 24px, #111 24px 48px)" }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
