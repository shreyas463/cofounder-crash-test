export type Option = {
  id: string;
  label: string;
};

export type Scenario = {
  id: string;
  title: string;
  prompt: string;
  options: Option[];
  talkPrompt: string;
};

export type Pack = {
  id: string;
  name: string;
  blurb: string;
  scenarios: Scenario[];
};

export const PACKS: Pack[] = [
  {
    id: "seed-meltdown",
    name: "Seed Stage Meltdown",
    blurb: "Ten disasters that show up before the term sheet is dry.",
    scenarios: [
      {
        id: "pivot",
        title: "The pivot ultimatum",
        prompt:
          "Your lead investor says the current product is a science project. They will only wire the next tranche if you pivot to an AI workflow tool by Friday.",
        options: [
          { id: "pivot-now", label: "Pivot this week. Runway beats pride." },
          { id: "negotiate", label: "Negotiate a 30-day proof, then decide." },
          { id: "walk", label: "Walk away. We pick the product, not them." },
          { id: "split-test", label: "Keep the core and spin up a skunkworks." },
        ],
        talkPrompt:
          "Who actually owns product direction when money is on the table: the two of you, or the person writing the check?",
      },
      {
        id: "faang",
        title: "The FAANG offer",
        prompt:
          "Your cofounder gets a staff offer: $480k, a team, and a start date in three weeks. The company has 11 months of runway and no revenue yet.",
        options: [
          { id: "bless", label: "Bless it. Nobody should be trapped here." },
          { id: "counter", label: "Counter with a raise and a clearer role." },
          { id: "vest-cliff", label: "They can leave, but unvested equity stays." },
          { id: "all-in", label: "Ask them to decline. We are all-in or we are done." },
        ],
        talkPrompt:
          "What does commitment mean when a safer, richer job appears? Agree on the exit rules before anyone needs them.",
      },
      {
        id: "runway",
        title: "Three months of runway",
        prompt:
          "The bank account says 90 days. Growth is flat. You can cut burn, raise a bridge on ugly terms, or go all-in on a launch.",
        options: [
          { id: "cut", label: "Cut burn to the bone and buy time." },
          { id: "bridge", label: "Take the bridge, even if the terms sting." },
          { id: "launch", label: "Spend on one launch. Die trying." },
          { id: "jobs", label: "Both of you take contract work to extend runway." },
        ],
        talkPrompt:
          "When cash is the constraint, do you protect time, protect equity, or protect the shot on goal?",
      },
      {
        id: "custom",
        title: "The custom-feature customer",
        prompt:
          "Your first real customer will pay $80k if you build a one-off workflow that blows up the roadmap for a quarter.",
        options: [
          { id: "take-it", label: "Take the money and build it." },
          { id: "productize", label: "Only if we can turn it into a product feature." },
          { id: "no", label: "Say no. Roadmap is the company." },
          { id: "paid-pilot", label: "Offer a paid pilot on the current product." },
        ],
        talkPrompt:
          "Is the first customer a partner or a boss? Write down the rule for custom work before the check arrives.",
      },
      {
        id: "hire",
        title: "The early hire who is slipping",
        prompt:
          "Your first engineer is kind, loyal, and missing every date. A stronger candidate is available now, and payroll cannot hold both.",
        options: [
          { id: "coach", label: "Give a 30-day plan with clear bars." },
          { id: "move-role", label: "Move them to a narrower role." },
          { id: "replace", label: "Let them go and hire the stronger person." },
          { id: "founder-cover", label: "You two cover the gaps until the next raise." },
        ],
        talkPrompt:
          "How fast do you act when an early hire is underperforming, and who makes the call?",
      },
      {
        id: "acquire",
        title: "The meh acquisition",
        prompt:
          "A larger company offers $6M cash. After the split and taxes it is life-changing, and also not why you started.",
        options: [
          { id: "sell", label: "Take it. A win is a win." },
          { id: "counter-offer", label: "Counter for more, then decide." },
          { id: "pass", label: "Pass. We are building the bigger thing." },
          { id: "one-yes", label: "Only sell if both of you want it." },
        ],
        talkPrompt:
          "What number, and what life, would make each of you sell? Say it out loud before an offer does.",
      },
      {
        id: "equity",
        title: "The equity renegotiation",
        prompt:
          "You split 50/50 at the start. One of you now works nights and weekends. The other has a new kid and a hard stop at 6.",
        options: [
          { id: "keep", label: "Keep 50/50. Life happens." },
          { id: "revisit", label: "Revisit the split against current contribution." },
          { id: "salary-gap", label: "Keep equity, change salary instead." },
          { id: "vest-forward", label: "Reset vesting from today, same split." },
        ],
        talkPrompt:
          "Is equity a thank-you for starting, or a running score of contribution? Pick the rule while you still like each other.",
      },
      {
        id: "hours",
        title: "The hours fight",
        prompt:
          "One of you is sending Slack at 1am and expects replies. The other says this pace will break the company, and them.",
        options: [
          { id: "sprint", label: "Sprint now. Rest after the next milestone." },
          { id: "hours-cap", label: "Set a hard weekly cap and protect it." },
          { id: "async", label: "No reply expectation after 7pm." },
          { id: "roles", label: "Split: one owns pace, one owns sustainability." },
        ],
        talkPrompt:
          "What does a normal week look like, and what happens when one of you cannot keep that pace?",
      },
      {
        id: "side",
        title: "The side project",
        prompt:
          "Your cofounder launched a newsletter and a tiny paid tool on weekends. It is getting attention. Your investors have not been told.",
        options: [
          { id: "fine", label: "Fine, as long as the company comes first." },
          { id: "disclose", label: "Disclose it and put a time box on it." },
          { id: "fold-in", label: "Fold anything related into the company." },
          { id: "stop", label: "Shut it down. Side projects split focus." },
        ],
        talkPrompt:
          "What outside work is allowed, who owns the IP, and when does a side project become a conflict?",
      },
      {
        id: "layoffs",
        title: "The layoff call",
        prompt:
          "You need to cut two of eight people to reach the next milestone. One is a friend who joined early. The other is newer and more expensive.",
        options: [
          { id: "performance", label: "Cut by performance, friendship aside." },
          { id: "cost", label: "Cut the most expensive seats first." },
          { id: "founders-pay", label: "Founders go to zero salary before anyone is cut." },
          { id: "raise-first", label: "Try a two-week raise sprint before cutting." },
        ],
        talkPrompt:
          "When you have to choose between loyalty, cost, and performance, whose rule wins?",
      },
    ],
  },
  {
    id: "hackathon",
    name: "Hackathon Weekend",
    blurb: "Eight fights that start before the demo timer hits zero.",
    scenarios: [
      {
        id: "scope",
        title: "Scope at hour six",
        prompt:
          "The idea is too big. One of you wants a thin demo that works. The other wants the ambitious version judges will remember.",
        options: [
          { id: "thin", label: "Ship the thin demo. Working beats impressive." },
          { id: "ambitious", label: "Go ambitious. Safe demos disappear." },
          { id: "split", label: "Split: one builds core, one builds the wow." },
          { id: "cut-feature", label: "Keep the story, cut one risky feature." },
        ],
        talkPrompt: "When time is the enemy, do you optimize for a working demo or a memorable one?",
      },
      {
        id: "present",
        title: "Who presents",
        prompt:
          "Demo slots are three minutes. One of you is the better speaker. The other built the part that actually works.",
        options: [
          { id: "speaker", label: "The stronger speaker presents." },
          { id: "builder", label: "The person who built the core presents." },
          { id: "both", label: "Split the three minutes." },
          { id: "coin", label: "Decide now and rehearse that person only." },
        ],
        talkPrompt: "Who speaks for the team when the room is watching, and how do you decide?",
      },
      {
        id: "sleep",
        title: "Sleep versus polish",
        prompt:
          "It is 3am. The demo works. One of you wants sleep. The other wants two more hours of polish.",
        options: [
          { id: "sleep", label: "Sleep. Tired founders demo worse." },
          { id: "polish", label: "Polish. The last 10% is the demo." },
          { id: "one-sleeps", label: "One sleeps, one polishes." },
          { id: "freeze", label: "Freeze the build. Only fix blockers." },
        ],
        talkPrompt: "What is the rule when one of you wants to keep going and the other is done?",
      },
      {
        id: "credit",
        title: "Credit on the slide",
        prompt:
          "The submission form has one 'team lead' field. Sponsors will email that person if you win.",
        options: [
          { id: "builder-lead", label: "The person who wrote most of the code." },
          { id: "idea-lead", label: "The person whose idea it was." },
          { id: "speaker-lead", label: "Whoever presents." },
          { id: "both-names", label: "Put both names everywhere it is allowed." },
        ],
        talkPrompt: "How do you share credit when a form, a prize, or a recruiter only has one slot?",
      },
      {
        id: "ghost",
        title: "The teammate who vanished",
        prompt:
          "Your third teammate has been gone for four hours. Their part of the demo is unfinished. They are not answering.",
        options: [
          { id: "cover", label: "Cover their part and keep them on the team." },
          { id: "cut-scope", label: "Cut their feature and keep moving." },
          { id: "remove", label: "Take them off the submission." },
          { id: "wait", label: "Wait one more hour, then decide." },
        ],
        talkPrompt: "What happens when someone disappears mid-build: cover, cut, or remove?",
      },
      {
        id: "judges",
        title: "Contradictory feedback",
        prompt:
          "A mentor says drop the AI angle. A sponsor says the AI angle is the only reason to pick you.",
        options: [
          { id: "mentor", label: "Trust the mentor. Clarity wins." },
          { id: "sponsor", label: "Trust the sponsor. They have a prize." },
          { id: "keep", label: "Keep the original plan. Too late to swerve." },
          { id: "blend", label: "Keep AI in the demo, drop it from the pitch." },
        ],
        talkPrompt: "Whose feedback do you trust when advice conflicts this close to the deadline?",
      },
      {
        id: "secret",
        title: "Open source or keep it",
        prompt:
          "A teammate wants to open-source the repo tonight for the portfolio. The other thinks this could become a company.",
        options: [
          { id: "open", label: "Open-source it. The weekend is the point." },
          { id: "private", label: "Keep it private until you decide." },
          { id: "open-later", label: "Open-source after a week, if nobody continues." },
          { id: "ask", label: "No publish until both of you agree." },
        ],
        talkPrompt: "Who owns the weekend's work, and when can it be published?",
      },
      {
        id: "continue",
        title: "Monday morning",
        prompt:
          "You placed, but did not win. One of you wants to keep building this week. The other has a job and is done.",
        options: [
          { id: "continue", label: "Keep going. Momentum is rare." },
          { id: "stop", label: "Stop. It was a weekend, not a company." },
          { id: "nights", label: "Continue nights-only for two weeks, then decide." },
          { id: "handoff", label: "Whoever wants it can continue alone." },
        ],
        talkPrompt: "If the weekend goes well, what does continuing actually require from each of you?",
      },
    ],
  },
];

export function getPack(packId: string): Pack | undefined {
  return PACKS.find((pack) => pack.id === packId);
}

export function getScenario(packId: string, scenarioId: string): Scenario | undefined {
  return getPack(packId)?.scenarios.find((scenario) => scenario.id === scenarioId);
}
