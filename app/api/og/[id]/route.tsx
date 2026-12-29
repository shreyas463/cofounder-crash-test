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
          background: "#090b0e",
          color: "#f4efe4",
          padding: "36px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#f0b429" }}>CRASH REPORT</div>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 3, color: "#8ea0b5" }}>COFOUNDER CRASH TEST</div>
        </div>
        <div style={{ display: "flex", marginTop: 28, gap: 18 }}>
          <div
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              background: "#1a1208",
              border: "3px solid #f0b429",
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", color: "#f0b429", fontSize: 18, letterSpacing: 3 }}>AMBER CORNER</div>
            <div style={{ display: "flex", fontSize: 42, marginTop: 8 }}>{a.toUpperCase()}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 36, color: "#f4efe4" }}>VS</div>
          <div
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              background: "#08141c",
              border: "3px solid #5ec8ff",
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", color: "#5ec8ff", fontSize: 18, letterSpacing: 3 }}>ICE CORNER</div>
            <div style={{ display: "flex", fontSize: 42, marginTop: 8 }}>{b.toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 28, gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", color: "#8ea0b5", fontSize: 18, letterSpacing: 2 }}>ALIGNMENT</div>
            <div style={{ display: "flex", fontSize: 84, color: "#f0b429" }}>{ready ? `${alignment}%` : "--"}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 2, justifyContent: "center" }}>
            <div style={{ display: "flex", color: "#8ea0b5", fontSize: 18, letterSpacing: 2 }}>VERDICT</div>
            <div style={{ display: "flex", fontSize: 40, marginTop: 6 }}>{verdict.toUpperCase()}</div>
            <div style={{ display: "flex", marginTop: 12, fontSize: 24, color: "#d7c7a4" }}>TOP CLASH: {clash.toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: "auto", height: 18, background: "repeating-linear-gradient(90deg, #f0b429 0 28px, #111 28px 56px)" }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
