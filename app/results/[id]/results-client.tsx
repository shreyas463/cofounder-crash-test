"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { api, readSeat, withCurrentSearch } from "@/lib/client";

type ResultScenario = {
  scenarioId: string;
  title: string;
  aChoiceLabel: string;
  bChoiceLabel: string;
  aPredictionLabel: string;
  bPredictionLabel: string;
  aligned: boolean;
  aReadB: boolean;
  bReadA: boolean;
};

type View = {
  id: string;
  startupName: string | null;
  playerA: { name: string };
  playerB: { name: string } | null;
  bothDone: boolean;
  hideDetails: boolean;
  resultsLimited: boolean;
  you: { role: "a" | "b" } | null;
  results: {
    alignment: number;
    mindA: number;
    mindB: number;
    verdict: string;
    verdictBlurb: string;
    topClash: string | null;
    scenarios: ResultScenario[];
    talkAbout: { title: string; prompt: string }[];
  } | null;
};

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    setShown(0);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 720);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown}%</>;
}

export function ResultsClient({ id }: { id: string }) {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState("");
  const [playHref, setPlayHref] = useState(`/play/${id}`);

  const load = useCallback(async () => {
    const seat = readSeat(id);
    const data = await api<View>(`/api/sessions/${id}`, {}, seat?.token);
    setView(data);
  }, [id]);

  useEffect(() => {
    setPlayHref(withCurrentSearch(`/play/${id}`));
    load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load."));
    const timer = setInterval(() => {
      load().catch(() => undefined);
    }, 2500);
    return () => clearInterval(timer);
  }, [id, load]);

  async function togglePrivacy(hideDetails: boolean) {
    const seat = readSeat(id);
    if (!seat) return;
    await api(`/api/sessions/${id}/privacy`, { method: "POST", body: JSON.stringify({ hideDetails }) }, seat.token);
    await load();
  }

  function shareText() {
    if (!view?.results || !view.playerB) return "";
    return `${view.playerA.name} vs ${view.playerB.name}: ${view.results.alignment}% aligned. Verdict: ${view.results.verdict}. Think you two would survive?`;
  }

  async function shareX() {
    const url = window.location.href;
    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText())}&url=${encodeURIComponent(url)}`;
    window.open(intent, "_blank", "noopener,noreferrer");
  }

  async function downloadCard() {
    if (!view?.results || !view.playerB) return;
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const display = "Anton, Impact, sans-serif";
    const body = "Barlow, Segoe UI, sans-serif";
    const fit = (text: string, maxWidth: number, start: number, family: string) => {
      let size = start;
      ctx.font = `${size}px ${family}`;
      while (size > 18 && ctx.measureText(text).width > maxWidth) {
        size -= 2;
        ctx.font = `${size}px ${family}`;
      }
      return size;
    };
    const hazard = (y: number) => {
      for (let x = 0; x < 1200; x += 48) {
        ctx.fillStyle = "#f0b429";
        ctx.fillRect(x, y, 24, 18);
        ctx.fillStyle = "#111111";
        ctx.fillRect(x + 24, y, 24, 18);
      }
    };

    ctx.fillStyle = "#07090c";
    ctx.fillRect(0, 0, 1200, 630);
    hazard(0);
    hazard(612);

    ctx.fillStyle = "#f0b429";
    ctx.font = `28px ${display}`;
    ctx.fillText("CRASH REPORT", 48, 68);
    ctx.fillStyle = "#a7b4c2";
    ctx.font = `18px ${body}`;
    ctx.textAlign = "right";
    ctx.fillText(`NO. ${view.id.slice(0, 8).toUpperCase()}`, 1152, 66);
    ctx.textAlign = "left";

    const drawCorner = (x: number, label: string, name: string, color: string, fill: string) => {
      ctx.fillStyle = fill;
      ctx.fillRect(x, 92, 500, 128);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 92, 500, 128);
      ctx.fillStyle = color;
      ctx.font = `18px ${body}`;
      ctx.fillText(label, x + 22, 128);
      ctx.fillStyle = "#f6f1e6";
      const size = fit(name.toUpperCase(), 456, 46, display);
      ctx.font = `${size}px ${display}`;
      ctx.fillText(name.toUpperCase(), x + 22, 178);
    };
    drawCorner(48, "AMBER CORNER", view.playerA.name, "#f0b429", "#1a1208");
    drawCorner(652, "ICE CORNER", view.playerB.name, "#5ec8ff", "#08141c");
    ctx.fillStyle = "#f6f1e6";
    ctx.font = `32px ${display}`;
    ctx.fillText("VS", 572, 168);

    ctx.fillStyle = "#f0b429";
    ctx.font = `120px ${display}`;
    ctx.fillText(`${view.results.alignment}%`, 48, 360);
    ctx.fillStyle = "#a7b4c2";
    ctx.font = `20px ${body}`;
    ctx.fillText("ALIGNMENT", 52, 392);

    ctx.strokeStyle = "rgba(240, 180, 41, 0.7)";
    ctx.lineWidth = 2;
    ctx.strokeRect(360, 250, 792, 168);
    ctx.fillStyle = "#f0b429";
    ctx.font = `18px ${body}`;
    ctx.fillText("VERDICT", 384, 282);
    ctx.fillStyle = "#f6f1e6";
    const verdict = view.results.verdict.toUpperCase();
    const verdictSize = fit(verdict, 744, 52, display);
    ctx.font = `${verdictSize}px ${display}`;
    ctx.fillText(verdict, 384, 338);
    const reads = `${view.results.mindA}% ${view.playerA.name.toUpperCase()} READ   ·   ${view.results.mindB}% ${view.playerB.name.toUpperCase()} READ`;
    const readSize = fit(reads, 744, 22, body);
    ctx.fillStyle = "#e4dccb";
    ctx.font = `${readSize}px ${body}`;
    ctx.fillText(reads, 384, 384);

    const clash = view.hideDetails && !view.you ? "DETAILS SEALED" : view.results.topClash ? view.results.topClash.toUpperCase() : "";
    ctx.fillStyle = "#d7c7a4";
    ctx.font = `22px ${body}`;
    const clashLine = clash ? `TOP CLASH  ${clash}` : "NO CLASH";
    const clashSize = fit(clashLine, 1104, 22, body);
    ctx.font = `${clashSize}px ${body}`;
    ctx.fillText(clashLine, 48, 470);

    ctx.fillStyle = "#a7b4c2";
    ctx.font = `18px ${body}`;
    ctx.fillText("COLLECTIBLE CRASH REPORT  ·  COFOUNDER CRASH TEST", 48, 560);

    const link = document.createElement("a");
    link.download = "crash-report.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  if (!view) {
    return (
      <main>
        <div className="hazard" />
        <div className="shell">
          <div className="status">
            <div className="pulse" />
            <p className="kicker">CRASH REPORT</p>
            <p className="muted">{error || "Reading the wreckage…"}</p>
          </div>
        </div>
      </main>
    );
  }

  if (!view.bothDone || !view.results || !view.playerB) {
    return (
      <main>
        <div className="hazard" />
        <div className="shell stack">
          <p className="kicker">CRASH REPORT</p>
          <h1>Not yet.</h1>
          <div className="status wait-card">
            <div className="meter" aria-hidden="true"><i /></div>
            <p className="prompt">Both founders have to finish before the reveal. This page refreshes on its own.</p>
          </div>
          <Link className="btn" href={playHref}>Back to the test</Link>
        </div>
      </main>
    );
  }

  const showDetails = !view.resultsLimited;

  return (
    <main>
      <div className="hazard" />
      <div className="shell">
        <p className="kicker">THE CRASH REPORT</p>
        <div className="scoreboard">
          <div className="corner amber">
            <div className="who">AMBER CORNER</div>
            <div className="name">{view.playerA.name}</div>
          </div>
          <div className="impact"><b>VS</b></div>
          <div className="corner ice">
            <div className="who">ICE CORNER</div>
            <div className="name">{view.playerB.name}</div>
          </div>
        </div>

        <section className="verdict impact-in">
          <p className="kicker">VERDICT</p>
          <div className="stamp">{view.results.verdict}</div>
          <p className="prompt" style={{ marginTop: 10 }}>{view.results.verdictBlurb}</p>
        </section>

        <div className="scores">
          <div><b><CountUp value={view.results.alignment} /></b><span>ALIGNMENT</span></div>
          <div><b><CountUp value={view.results.mindA} /></b><span>{view.playerA.name.toUpperCase()} READ</span></div>
          <div><b><CountUp value={view.results.mindB} /></b><span>{view.playerB.name.toUpperCase()} READ</span></div>
        </div>

        {view.you ? (
          <label className="toggle">
            <input
              type="checkbox"
              checked={view.hideDetails}
              onChange={(event) => togglePrivacy(event.target.checked)}
            />
            Hide detailed answers on the public share
          </label>
        ) : null}

        {showDetails ? (
          <>
            <div className="stack">
              {view.results.scenarios.map((scenario) => (
                <article className="card" key={scenario.scenarioId}>
                  <p className="kicker">{scenario.aligned ? "AGREEMENT" : "CLASH"}</p>
                  <h2 className="scenario-title" style={{ fontSize: "1.6rem" }}>{scenario.title}</h2>
                  <div className="split">
                    <div className="corner amber">
                      <div className="who">{view.playerA.name}</div>
                      <p>{scenario.aChoiceLabel}</p>
                      <span className={`pill ${scenario.aReadB ? "ok" : "bad"}`}>
                        {scenario.aReadB ? "READ THEM" : "MISSED THEM"}
                      </span>
                    </div>
                    <div className="corner ice">
                      <div className="who">{view.playerB?.name}</div>
                      <p>{scenario.bChoiceLabel}</p>
                      <span className={`pill ${scenario.bReadA ? "ok" : "bad"}`}>
                        {scenario.bReadA ? "READ THEM" : "MISSED THEM"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <section className="card" style={{ marginTop: 14 }}>
              <p className="kicker">TALK ABOUT THESE BEFORE YOU SIGN ANYTHING</p>
              {view.results.talkAbout.length === 0 ? (
                <p className="prompt">No clashes. Still say the quiet parts out loud.</p>
              ) : (
                <ul className="talk">
                  {view.results.talkAbout.map((item) => (
                    <li key={item.title}><b>{item.title}.</b> {item.prompt}</li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : (
          <p className="prompt">The founders sealed the detailed answers. Scores and the verdict stay public.</p>
        )}

        <div className="stack" style={{ marginTop: 16 }}>
          <button className="btn" onClick={shareX}>Share on X</button>
          <button className="btn ghost" onClick={downloadCard}>Download crash report</button>
          <Link className="btn ghost" href="/">Run another test</Link>
          <Link className="btn ice" href="/">Try with someone else</Link>
        </div>
        <p className="disclaimer">Playful crash report only. Not a binding partnership decision.</p>
      </div>
    </main>
  );
}
