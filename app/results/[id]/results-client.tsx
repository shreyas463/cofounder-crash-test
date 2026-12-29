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
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#07090c";
    ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#f0b429";
    for (let x = 0; x < 1200; x += 48) ctx.fillRect(x, 0, 24, 18);
    ctx.fillStyle = "#f0b429";
    ctx.font = "22px sans-serif";
    ctx.fillText("CRASH REPORT", 48, 62);
    ctx.fillStyle = "#a7b4c2";
    ctx.fillText("COFOUNDER CRASH TEST", 860, 62);
    ctx.strokeStyle = "#f0b429";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 88, 470, 118);
    ctx.strokeStyle = "#5ec8ff";
    ctx.strokeRect(682, 88, 470, 118);
    ctx.fillStyle = "#f0b429";
    ctx.font = "18px sans-serif";
    ctx.fillText("AMBER CORNER", 68, 122);
    ctx.fillStyle = "#5ec8ff";
    ctx.fillText("ICE CORNER", 702, 122);
    ctx.fillStyle = "#f6f1e6";
    ctx.font = "40px sans-serif";
    ctx.fillText(view.playerA.name.toUpperCase(), 68, 172);
    ctx.fillText(view.playerB.name.toUpperCase(), 702, 172);
    ctx.fillStyle = "#f6f1e6";
    ctx.font = "28px sans-serif";
    ctx.fillText("VS", 575, 158);
    ctx.fillStyle = "#f0b429";
    ctx.font = "108px sans-serif";
    ctx.fillText(`${view.results.alignment}%`, 48, 340);
    ctx.fillStyle = "#a7b4c2";
    ctx.font = "22px sans-serif";
    ctx.fillText("ALIGNMENT", 52, 374);
    ctx.fillStyle = "#f6f1e6";
    ctx.font = "28px sans-serif";
    ctx.fillText(`${view.results.mindA}%  ${view.playerA.name.toUpperCase()} READ`, 360, 300);
    ctx.fillText(`${view.results.mindB}%  ${view.playerB.name.toUpperCase()} READ`, 360, 344);
    ctx.font = "36px sans-serif";
    ctx.fillText(view.results.verdict.toUpperCase(), 360, 400);
    const clash = view.hideDetails && !view.you ? "DETAILS SEALED" : view.results.topClash || "NO CLASH";
    ctx.fillStyle = "#d7c7a4";
    ctx.font = "22px sans-serif";
    ctx.fillText(`TOP CLASH  ${clash.toUpperCase()}`, 48, 470);
    ctx.fillStyle = "#a7b4c2";
    ctx.fillText("COLLECTIBLE CRASH REPORT", 48, 530);
    ctx.fillStyle = "#f0b429";
    for (let x = 0; x < 1200; x += 48) ctx.fillRect(x, 612, 24, 18);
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
