"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PACKS } from "@/lib/scenarios";
import { api, withCurrentSearch, writeSeat } from "@/lib/client";

export default function HomePage() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [startup, setStartup] = useState("");
  const [packId, setPackId] = useState(PACKS[0].id);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function start() {
    setBusy(true);
    setError("");
    try {
      const created = await api<{ id: string; token: string; role: "a" }>("/api/sessions", {
        method: "POST",
        body: JSON.stringify({ name, startupName: startup, packId }),
      });
      writeSeat(created.id, { token: created.token, role: "a" });
      router.push(withCurrentSearch(`/play/${created.id}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start.");
      setBusy(false);
    }
  }

  return (
    <main>
      <div className="hazard" />
      <div className="shell">
        <p className="kicker">FOUNDER A VS FOUNDER B</p>
        <h1>You think you&apos;re aligned. Prove it.</h1>
        <div className="hero-visual">
          <img src="/hero.jpg" alt="Two crash-test founders colliding in office chairs" />
          <div className="hero-rail">
            <span className="amber">Amber corner</span>
            <span>Impact</span>
            <span className="ice">Ice corner</span>
          </div>
        </div>
        <div className="manifesto">
          <p>Most startups don&apos;t die from competition.</p>
          <p>They die from cofounders who never pressure-tested the hard calls.</p>
          <strong>The crash begins now.</strong>
        </div>

        {!open ? (
          <button className="btn" onClick={() => setOpen(true)}>Start a crash test</button>
        ) : (
          <div className="card stack">
            <label className="field">
              Your name
              <input type="text" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Founder A" autoComplete="nickname" />
            </label>
            <label className="field">
              Startup name, optional
              <input type="text" value={startup} maxLength={40} onChange={(e) => setStartup(e.target.value)} placeholder="Stealth" />
            </label>
            <div className="stack">
              {PACKS.map((pack) => (
                <button key={pack.id} className={`pack ${packId === pack.id ? "on" : ""}`} onClick={() => setPackId(pack.id)}>
                  <b>{pack.name}</b>
                  <span>{pack.blurb}</span>
                </button>
              ))}
            </div>
            <button className="btn" disabled={busy || name.trim().length < 1} onClick={start}>
              {busy ? "Arming the sled…" : "Enter the amber corner"}
            </button>
            {error ? <p className="error">{error}</p> : null}
          </div>
        )}

        <p className="disclaimer">Playful crash report only. Not a binding partnership, legal, or hiring decision. No accounts. Your partner plays from their own phone.</p>
      </div>
    </main>
  );
}
