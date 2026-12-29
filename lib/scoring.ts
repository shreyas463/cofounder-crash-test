import { getPack, type Scenario } from "./scenarios";

export type AnswerRow = {
  player: "a" | "b";
  scenario_id: string;
  choice: string;
  prediction: string;
};

export type ScenarioResult = {
  scenarioId: string;
  title: string;
  prompt: string;
  talkPrompt: string;
  aChoice: string;
  bChoice: string;
  aChoiceLabel: string;
  bChoiceLabel: string;
  aPrediction: string;
  bPrediction: string;
  aPredictionLabel: string;
  bPredictionLabel: string;
  aligned: boolean;
  aReadB: boolean;
  bReadA: boolean;
};

export type CrashResult = {
  alignment: number;
  mindA: number;
  mindB: number;
  verdict: string;
  verdictBlurb: string;
  topClash: string | null;
  scenarios: ScenarioResult[];
  talkAbout: { title: string; prompt: string }[];
};

function labelFor(scenario: Scenario, optionId: string): string {
  return scenario.options.find((option) => option.id === optionId)?.label ?? optionId;
}

export function verdictFor(alignment: number): { verdict: string; blurb: string } {
  if (alignment >= 90) {
    return { verdict: "Ship it together", blurb: "You picked the same disasters the same way. Rare. Use it." };
  }
  if (alignment >= 75) {
    return { verdict: "Same rocket, different playlist", blurb: "Mostly aligned, with a few fights worth having on purpose." };
  }
  if (alignment >= 55) {
    return { verdict: "Needs a founder therapist", blurb: "You can build together. You cannot skip the hard conversations." };
  }
  if (alignment >= 40) {
    return { verdict: "Term sheet not included", blurb: "The clashes are structural. Talk before anyone signs anything." };
  }
  return { verdict: "Rage-quit by Series A", blurb: "This pairing detonates under ordinary startup weather. Better to know now." };
}

export function scoreSession(packId: string, answers: AnswerRow[]): CrashResult | null {
  const pack = getPack(packId);
  if (!pack) return null;
  const byKey = new Map(answers.map((row) => [`${row.player}:${row.scenario_id}`, row]));
  const scenarios: ScenarioResult[] = [];

  for (const scenario of pack.scenarios) {
    const a = byKey.get(`a:${scenario.id}`);
    const b = byKey.get(`b:${scenario.id}`);
    if (!a || !b) return null;
    scenarios.push({
      scenarioId: scenario.id,
      title: scenario.title,
      prompt: scenario.prompt,
      talkPrompt: scenario.talkPrompt,
      aChoice: a.choice,
      bChoice: b.choice,
      aChoiceLabel: labelFor(scenario, a.choice),
      bChoiceLabel: labelFor(scenario, b.choice),
      aPrediction: a.prediction,
      bPrediction: b.prediction,
      aPredictionLabel: labelFor(scenario, a.prediction),
      bPredictionLabel: labelFor(scenario, b.prediction),
      aligned: a.choice === b.choice,
      aReadB: a.prediction === b.choice,
      bReadA: b.prediction === a.choice,
    });
  }

  const total = scenarios.length || 1;
  const alignedCount = scenarios.filter((row) => row.aligned).length;
  const alignment = Math.round((alignedCount / total) * 100);
  const mindA = Math.round((scenarios.filter((row) => row.aReadB).length / total) * 100);
  const mindB = Math.round((scenarios.filter((row) => row.bReadA).length / total) * 100);
  const clashes = scenarios.filter((row) => !row.aligned);
  const top = clashes.find((row) => !row.aReadB || !row.bReadA) ?? clashes[0] ?? null;
  const { verdict, blurb } = verdictFor(alignment);

  return {
    alignment,
    mindA,
    mindB,
    verdict,
    verdictBlurb: blurb,
    topClash: top?.title ?? null,
    scenarios,
    talkAbout: clashes.map((row) => ({ title: row.title, prompt: row.talkPrompt })),
  };
}
