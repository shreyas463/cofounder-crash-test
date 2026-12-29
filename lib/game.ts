import { sql } from "./db";
import { hashToken, newId, newInviteCode, newToken, tokensMatch } from "./ids";
import { getPack, getScenario } from "./scenarios";
import { scoreSession, type AnswerRow, type CrashResult } from "./scoring";

export type PlayerRole = "a" | "b";

export type SessionRow = {
  id: string;
  invite_code: string;
  pack_id: string;
  startup_name: string | null;
  player_a_name: string;
  player_b_name: string | null;
  player_a_token_hash: string;
  player_b_token_hash: string | null;
  hide_details: boolean;
  created_at: string;
  completed_at: string | null;
};

export type PublicPlayer = {
  name: string;
  answered: number;
  done: boolean;
};

export type SessionView = {
  id: string;
  inviteCode: string;
  packId: string;
  packName: string;
  scenarioCount: number;
  startupName: string | null;
  playerA: PublicPlayer;
  playerB: PublicPlayer | null;
  bothDone: boolean;
  hideDetails: boolean;
  you: {
    role: PlayerRole;
    answers: Record<string, { choice: string; prediction: string }>;
  } | null;
  results: CrashResult | null;
  resultsLimited: boolean;
};

export async function getSession(id: string): Promise<SessionRow | null> {
  const rows = await sql<SessionRow>("select * from sessions where id = $1", [id]);
  return rows[0] ?? null;
}

export async function getSessionByInvite(code: string): Promise<SessionRow | null> {
  const rows = await sql<SessionRow>("select * from sessions where invite_code = $1", [code]);
  return rows[0] ?? null;
}

export async function getAnswers(sessionId: string): Promise<AnswerRow[]> {
  return sql<AnswerRow>(
    "select player, scenario_id, choice, prediction from answers where session_id = $1",
    [sessionId],
  );
}

export function roleForToken(session: SessionRow, token: string | null): PlayerRole | null {
  if (!token) return null;
  if (tokensMatch(token, session.player_a_token_hash)) return "a";
  if (session.player_b_token_hash && tokensMatch(token, session.player_b_token_hash)) return "b";
  return null;
}

function countFor(answers: AnswerRow[], player: PlayerRole, total: number): PublicPlayer["answered"] {
  return answers.filter((row) => row.player === player).length;
}

export async function viewSession(session: SessionRow, token: string | null): Promise<SessionView> {
  const pack = getPack(session.pack_id);
  const total = pack?.scenarios.length ?? 0;
  const answers = await getAnswers(session.id);
  const aCount = countFor(answers, "a", total);
  const bCount = countFor(answers, "b", total);
  const aDone = total > 0 && aCount >= total;
  const bDone = Boolean(session.player_b_name) && total > 0 && bCount >= total;
  const bothDone = aDone && bDone;
  const role = roleForToken(session, token);
  const scored = bothDone ? scoreSession(session.pack_id, answers) : null;
  const limited = Boolean(bothDone && session.hide_details && !role);

  let results: CrashResult | null = scored;
  if (scored && limited) {
    results = {
      ...scored,
      topClash: null,
      scenarios: [],
      talkAbout: [],
    };
  }

  const youAnswers: Record<string, { choice: string; prediction: string }> = {};
  if (role) {
    for (const row of answers.filter((answer) => answer.player === role)) {
      youAnswers[row.scenario_id] = { choice: row.choice, prediction: row.prediction };
    }
  }

  return {
    id: session.id,
    inviteCode: session.invite_code,
    packId: session.pack_id,
    packName: pack?.name ?? session.pack_id,
    scenarioCount: total,
    startupName: session.startup_name,
    playerA: { name: session.player_a_name, answered: aCount, done: aDone },
    playerB: session.player_b_name
      ? { name: session.player_b_name, answered: bCount, done: bDone }
      : null,
    bothDone,
    hideDetails: session.hide_details,
    you: role ? { role, answers: youAnswers } : null,
    results,
    resultsLimited: limited,
  };
}

export async function createSession(input: {
  name: string;
  startupName: string | null;
  packId: string;
}): Promise<{ session: SessionRow; token: string }> {
  const pack = getPack(input.packId);
  if (!pack) throw new Error("Unknown pack");
  const token = newToken();
  const session: SessionRow = {
    id: newId(),
    invite_code: newInviteCode(),
    pack_id: pack.id,
    startup_name: input.startupName,
    player_a_name: input.name,
    player_b_name: null,
    player_a_token_hash: hashToken(token),
    player_b_token_hash: null,
    hide_details: false,
    created_at: new Date().toISOString(),
    completed_at: null,
  };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await sql(
        `insert into sessions (
          id, invite_code, pack_id, startup_name, player_a_name, player_a_token_hash
        ) values ($1, $2, $3, $4, $5, $6)`,
        [
          session.id,
          session.invite_code,
          session.pack_id,
          session.startup_name,
          session.player_a_name,
          session.player_a_token_hash,
        ],
      );
      return { session, token };
    } catch (error) {
      session.invite_code = newInviteCode();
      if (attempt === 4) throw error;
    }
  }
  throw new Error("Could not create session");
}

export async function joinSession(session: SessionRow, name: string): Promise<{ token: string } | { error: string; status: number }> {
  if (session.player_b_token_hash) {
    return { error: "This crash test already has a second founder.", status: 409 };
  }
  const token = newToken();
  const updated = await sql<{ id: string }>(
    `update sessions
     set player_b_name = $2, player_b_token_hash = $3
     where id = $1 and player_b_token_hash is null
     returning id`,
    [session.id, name, hashToken(token)],
  );
  if (!updated[0]) return { error: "This crash test already has a second founder.", status: 409 };
  return { token };
}

export async function saveAnswer(input: {
  session: SessionRow;
  role: PlayerRole;
  scenarioId: string;
  choice: string;
  prediction: string;
}): Promise<{ error: string; status: number } | { ok: true }> {
  const scenario = getScenario(input.session.pack_id, input.scenarioId);
  if (!scenario) return { error: "Unknown scenario.", status: 400 };
  const optionIds = new Set(scenario.options.map((option) => option.id));
  if (!optionIds.has(input.choice) || !optionIds.has(input.prediction)) {
    return { error: "Pick one of the listed options.", status: 400 };
  }
  if (input.role === "b" && !input.session.player_b_token_hash) {
    return { error: "Join the crash test first.", status: 403 };
  }

  await sql(
    `insert into answers (session_id, player, scenario_id, choice, prediction)
     values ($1, $2, $3, $4, $5)
     on conflict (session_id, player, scenario_id)
     do update set choice = excluded.choice, prediction = excluded.prediction`,
    [input.session.id, input.role, input.scenarioId, input.choice, input.prediction],
  );

  const pack = getPack(input.session.pack_id);
  const total = pack?.scenarios.length ?? 0;
  const answers = await getAnswers(input.session.id);
  const aDone = answers.filter((row) => row.player === "a").length >= total;
  const bDone = answers.filter((row) => row.player === "b").length >= total;
  if (aDone && bDone && input.session.player_b_name) {
    await sql("update sessions set completed_at = coalesce(completed_at, now()) where id = $1", [input.session.id]);
  }
  return { ok: true };
}

export async function setHideDetails(sessionId: string, hideDetails: boolean): Promise<void> {
  await sql("update sessions set hide_details = $2 where id = $1", [sessionId, hideDetails]);
}
