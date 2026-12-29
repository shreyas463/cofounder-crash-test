"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, readSeat, withCurrentSearch, writeSeat } from "@/lib/client";

type Invite = {
  id: string;
  inviteCode: string;
  packName: string;
  scenarioCount: number;
  startupName: string | null;
  playerAName: string;
  playerBJoined: boolean;
  playerBName: string | null;
};

export default function JoinPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = (params.code || "").toUpperCase();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Invite>(`/api/invite/${code}`)
      .then((data) => {
        setInvite(data);
        const seat = readSeat(data.id);
        if (seat) router.replace(withCurrentSearch(`/play/${data.id}`));
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Invite not found."));
  }, [code, router]);

  async function join() {
    if (!invite) return;
    setBusy(true);
    setError("");
    try {
      const joined = await api<{ id: string; token: string; role: "b" }>(`/api/sessions/${invite.id}/join`, {
        method: "POST",
        body: JSON.stringify({ name, inviteCode: invite.inviteCode }),
      });
      writeSeat(joined.id, { token: joined.token, role: "b" });
      router.push(withCurrentSearch(`/play/${joined.id}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join.");
      setBusy(false);
    }
  }

  return (
    <main>
      <div className="hazard" />
      <div className="shell">
        {invite ? (
          <>
            <p className="kicker">ICE CORNER</p>
            <h1>You&apos;ve been challenged.</h1>
            <div className="card stack" style={{ marginTop: 16 }}>
              <p className="prompt">
                {invite.playerAName} wants to crash-test {invite.startupName || "the partnership"} with you.
                Pack: {invite.packName}. {invite.scenarioCount} scenarios. Answers stay hidden until you both finish.
              </p>
              {invite.playerBJoined ? (
                <>
                  <p>This seat is already taken{invite.playerBName ? ` by ${invite.playerBName}` : ""}.</p>
                  <Link className="btn ghost" href={`/results/${invite.id}`}>See the crash report</Link>
                </>
              ) : (
                <>
                  <label className="field">
                    Your name
                    <input type="text" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Founder B" autoComplete="nickname" />
                  </label>
                  <button className="btn ice" disabled={busy || !name.trim()} onClick={join}>
                    {busy ? "Buckling in…" : "Enter the ice corner"}
                  </button>
                </>
              )}
              {error ? <p className="error">{error}</p> : null}
            </div>
          </>
        ) : error ? (
          <>
            <p className="kicker">INVITE</p>
            <h1>No crash test here.</h1>
            <div className="status" style={{ marginTop: 16 }}>
              <p className="error" style={{ marginTop: 0 }}>Invite not found.</p>
              <p className="prompt">Check the link, or start a new crash test and send a fresh invite.</p>
              <Link className="btn" href="/">Start a crash test</Link>
            </div>
          </>
        ) : (
          <>
            <p className="kicker">ICE CORNER</p>
            <h1>You&apos;ve been challenged.</h1>
            <div className="status" style={{ marginTop: 16 }}>
              <div className="pulse" />
              <p className="muted">Loading the invite…</p>
            </div>
          </>
        )}
        <p className="disclaimer">Playful crash report only. Not a binding decision.</p>
      </div>
    </main>
  );
}
