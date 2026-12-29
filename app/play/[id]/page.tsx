"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, readSeat, withCurrentSearch } from "@/lib/client";
import { getPack } from "@/lib/scenarios";

type View = {
  id: string;
  inviteCode: string;
  packId: string;
  packName: string;
  scenarioCount: number;
  startupName: string | null;
  playerA: { name: string; answered: number; done: boolean };
  playerB: { name: string; answered: number; done: boolean } | null;
  bothDone: boolean;
  you: { role: "a" | "b"; answers: Record<string, { choice: string; prediction: string }> } | null;
};

export default function PlayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const [phase, setPhase] = useState<"choice" | "predict">("choice");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const loadSeq = useRef(0);

  const token = typeof window === "undefined" ? null : readSeat(id)?.token ?? null;

  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    const seat = readSeat(id);
    const data = await api<View>(`/api/sessions/${id}`, {}, seat?.token);
    if (seq !== loadSeq.current) return data;
    setView(data);
    if (data.bothDone) router.replace(withCurrentSearch(`/results/${id}`));
    return data;
  }, [id, router]);

  useEffect(() => {
    load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load."));
  }, [load]);

  const waiting = Boolean(view?.you && Object.keys(view.you.answers).length >= (view?.scenarioCount ?? Infinity) && !view?.bothDone);

  useEffect(() => {
    const timer = setInterval(() => {
      load().catch(() => undefined);
    }, waiting ? 800 : 2500);
    return () => clearInterval(timer);
  }, [load, waiting]);

  const pack = view ? getPack(view.packId) : undefined;
  const answered = view?.you ? Object.keys(view.you.answers).length : 0;
  const scenario = pack?.scenarios[answered];
  const partnerName = view?.you?.role === "b" ? view.playerA.name : view?.playerB?.name || "your partner";
  const inviteUrl = useMemo(() => {
    if (!view || typeof window === "undefined") return "";
    return `${window.location.origin}/join/${view.inviteCode}${window.location.search}`;
  }, [view]);

  async function submit(prediction: string) {
    if (!scenario || !choice || !token) return;
    setBusy(true);
    setError("");
    try {
      await api(`/api/sessions/${id}/answer`, {
        method: "POST",
        body: JSON.stringify({ scenarioId: scenario.id, choice, prediction }),
      }, token);
      setChoice(null);
      setPhase("choice");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function copyText(value: string) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    const copiedOk = document.execCommand("copy");
    field.remove();
    if (!copiedOk) throw new Error("Could not copy the invite.");
  }

  async function copyInvite() {
    setInviteError("");
    try {
      await copyText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setInviteError("Could not copy the invite. Select the link and copy it.");
    }
  }

  async function shareInvite() {
    setInviteError("");
    if (!navigator.share) {
      await copyInvite();
      return;
    }
    try {
      await navigator.share({ title: "Cofounder Crash Test", text: "Crash-test our cofounder alignment.", url: inviteUrl });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      await copyInvite();
    }
  }

  if (!view) {
    return (
      <main>
        <div className="hazard" />
        <div className="shell">
          <div className="status">
            <div className="pulse" />
            <p className="kicker">CRASH TEST</p>
            <p className="muted">{error || "Loading the sled…"}</p>
          </div>
        </div>
      </main>
    );
  }

  if (!view.you) {
    return (
      <main>
        <div className="hazard" />
        <div className="shell stack">
          <p className="kicker">SEAT CHECK</p>
          <h1>This seat is locked.</h1>
          <p className="prompt">Open the invite link on the phone that should play, or start a new crash test.</p>
          <Link className="btn" href="/">Start a crash test</Link>
        </div>
      </main>
    );
  }

  const youDone = answered >= view.scenarioCount;
  const partnerDone = view.you.role === "a" ? Boolean(view.playerB?.done) : view.playerA.done;
  const progress = Math.round((answered / Math.max(view.scenarioCount, 1)) * 100);

  return (
    <main>
      <div className="hazard" />
      <div className="shell">
        <p className="kicker">{view.startupName || view.packName}</p>
        <div className="scoreboard">
          <div className="corner amber">
            <div className="who">AMBER CORNER</div>
            <div className="name">{view.playerA.name}</div>
            <div className="pts">{String(view.playerA.answered).padStart(2, "0")}</div>
          </div>
          <div className="impact">
            <span>IMPACT</span>
            <b>{String(answered).padStart(2, "0")}</b>
            <span>{view.scenarioCount} HITS</span>
          </div>
          <div className="corner ice">
            <div className="who">ICE CORNER</div>
            <div className="name">{view.playerB?.name || "WAITING"}</div>
            <div className="pts">{String(view.playerB?.answered ?? 0).padStart(2, "0")}</div>
          </div>
        </div>
        <div className="bar"><i style={{ width: `${progress}%` }} /></div>

        {!youDone && scenario ? (
          <section className="card enter" key={`${scenario.id}-${phase}`}>
            <p className="kicker">SCENARIO {String(answered + 1).padStart(2, "0")} / {String(view.scenarioCount).padStart(2, "0")}</p>
            <h2 className="scenario-title">{scenario.title}</h2>
            <p className="prompt">{scenario.prompt}</p>
            {phase === "choice" ? (
              <div className="stack">
                <p className="kicker">YOUR CALL</p>
                {scenario.options.map((option) => (
                  <button
                    key={option.id}
                    className={`option ${choice === option.id ? "on" : ""}`}
                    onClick={() => {
                      setChoice(option.id);
                      setPhase("predict");
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="stack">
                <p className="kicker">READ {partnerName.toUpperCase()}</p>
                <p className="muted">What will they pick? Your guess stays hidden until you both finish.</p>
                {scenario.options.map((option) => (
                  <button
                    key={option.id}
                    className="option ice"
                    disabled={busy}
                    onClick={() => submit(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
                <button className="btn ghost" onClick={() => setPhase("choice")}>Back to your call</button>
              </div>
            )}
            {error ? <p className="error">{error}</p> : null}
          </section>
        ) : (
          <section className="card stack wait-card">
            <p className="kicker">YOUR RUN IS IN</p>
            <h2 className="scenario-title">Hold the reveal.</h2>
            <p className="prompt">
              {view.bothDone || partnerDone
                ? "Both runs are in. Opening the crash report."
                : view.playerB
                  ? `${partnerName} still has scenarios left. The crash report unlocks when you both finish.`
                  : "Send the invite. You can finish first. They play on their own time."}
            </p>
            <div className="meter" aria-hidden="true"><i /></div>
          </section>
        )}

        {view.you.role === "a" ? (
          <div className="invite">
            <p className="kicker">MAKE IT PERSONAL</p>
            <p>Send this to your cofounder. They play asynchronously.</p>
            <code>{inviteUrl}</code>
            <div className="row">
              <button className="btn ghost" onClick={copyInvite}>{copied ? "Copied" : "Copy invite"}</button>
              <button className="btn" onClick={shareInvite}>Share invite</button>
            </div>
            {inviteError ? <p className="error">{inviteError}</p> : null}
          </div>
        ) : null}
        <p className="disclaimer">Playful crash report only. Not a binding decision.</p>
      </div>
    </main>
  );
}
