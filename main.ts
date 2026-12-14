// The Honest Excuse — one-line entry builder.
//
// Method (reinforcement-learning one-liner gate):
//   1. Draft >=20 candidates from >=4 idea families.
//   2. Score each on five axes (0-10): funny, honest, recognisable,
//      boss-safe, concise. Funny weighs most, then honest, matching
//      the judge brief; boss-safety is a hard sanity filter, because
//      a line that reads as a complaint loses to a real excuse.
//   3. Take the top five into a pairwise tournament (each pair judged
//      on: is it an excuse a boss could accept, is it funny, is it
//      honest, is it recognisable, does it land in one line).
//   4. Compress the winner three ways, keep the version that stays
//      75-140 chars, keeps a concrete anchor (a day, a clock time, an
//      object) and ends on a deadpan twist in the last clause.
//   5. Self-check the gate: one line, 1-280 chars, not only space.
//
// Stock punchlines (dog ate it, generic traffic, sick pet) were
// excluded at drafting time; the judge brief names them as weak.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  funny: number;
  honest: number;
  recognisable: number;
  bossSafe: number;
  concise: number;
};

type Candidate = {
  family: string;
  line: string;
  scores: Scores;
  note: string;
};

// Four families: avoidance (not starting), perfectionism (polishing
// instead of finishing), calendar chaos (meetings/tabs), and
// file-version farce (final_v7). Five candidates each, twenty total.
const candidates: Candidate[] = [
  // --- avoidance: the work was never really started ---
  {
    family: "avoidance",
    line: "Sorry, I called it 'nearly done' from Tuesday because opening the file would have made 'not started' official.",
    scores: { funny: 9, honest: 10, recognisable: 9, bossSafe: 8, concise: 8 },
    note: "confession plus bureaucratic twist; Tuesday is the anchor",
  },
  {
    family: "avoidance",
    line: "Honestly, I opened the file at 9, panicked at 9:04, and spent the day looking busy enough to deserve an extension.",
    scores: { funny: 8, honest: 9, recognisable: 8, bossSafe: 7, concise: 6 },
    note: "clock anchor works, tail slightly long",
  },
  {
    family: "avoidance",
    line: "I planned to start Monday, but procrastination had already booked me solid until the deadline.",
    scores: { funny: 7, honest: 8, recognisable: 8, bossSafe: 7, concise: 9 },
    note: "clean, but procrastination naming itself is a known shape",
  },
  {
    family: "avoidance",
    line: "Sorry, I kept moving it to tomorrow until tomorrow turned out to be today, with witnesses.",
    scores: { funny: 8, honest: 8, recognisable: 8, bossSafe: 8, concise: 8 },
    note: "witnesses is a nice deadpan button",
  },
  {
    family: "avoidance",
    line: "I told myself I'd start after one coffee; three coffees and 47 tabs later, the deadline had left without me.",
    scores: { funny: 8, honest: 7, recognisable: 9, bossSafe: 7, concise: 7 },
    note: "very recognisable, coffee-tabs is close to stock",
  },
  // --- perfectionism: polishing instead of finishing ---
  {
    family: "perfectionism",
    line: "Sorry, I polished page one for two days, then met pages two to twelve at 4:58 p.m. and we all panicked together.",
    scores: { funny: 9, honest: 8, recognisable: 9, bossSafe: 8, concise: 7 },
    note: "strong visual; 4:58 anchor, shared panic twist",
  },
  {
    family: "perfectionism",
    line: "I spent so long making the spreadsheet look finished that I forgot to finish the spreadsheet.",
    scores: { funny: 8, honest: 8, recognisable: 8, bossSafe: 8, concise: 9 },
    note: "tight loop joke, a little generic without an anchor",
  },
  {
    family: "perfectionism",
    line: "Sorry, I did the hard part twice, the easy part never, and 'almost done' did a lot of unpaid work this week.",
    scores: { funny: 8, honest: 8, recognisable: 7, bossSafe: 7, concise: 7 },
    note: "unpaid work lands, structure slightly busy",
  },
  {
    family: "perfectionism",
    line: "I missed it because Tuesday me wanted it perfect and Friday me inherited the consequences.",
    scores: { funny: 7, honest: 8, recognisable: 8, bossSafe: 8, concise: 9 },
    note: "past-self blame is familiar, low surprise",
  },
  {
    family: "perfectionism",
    line: "Honestly, I rewrote the first paragraph eleven times and treated that as progress until about an hour ago.",
    scores: { funny: 7, honest: 9, recognisable: 8, bossSafe: 8, concise: 7 },
    note: "eleven is specific; ending is flat rather than a twist",
  },
  // --- calendar chaos: the week ate the work ---
  {
    family: "calendar",
    line: "Sorry, my 20-minute task met 14 tabs, 3 meetings, and a sudden need to reorganise my desktop first.",
    scores: { funny: 8, honest: 7, recognisable: 9, bossSafe: 7, concise: 8 },
    note: "numbers carry it; desktop detour is recognisable",
  },
  {
    family: "calendar",
    line: "I had it scheduled for Thursday, right after the meeting about scheduling it for Thursday.",
    scores: { funny: 8, honest: 6, recognisable: 8, bossSafe: 6, concise: 9 },
    note: "funny, but edges toward complaint about meetings",
  },
  {
    family: "calendar",
    line: "Sorry, every 'quick question' this week took 40 minutes, and mine was scheduled last.",
    scores: { funny: 7, honest: 7, recognisable: 9, bossSafe: 6, concise: 9 },
    note: "blames other people a bit too much for a boss",
  },
  {
    family: "calendar",
    line: "I blocked two hours for it on Wednesday and spent both defending the block from calendar invites.",
    scores: { funny: 8, honest: 7, recognisable: 8, bossSafe: 6, concise: 8 },
    note: "recognisable, again slightly complaint-shaped",
  },
  {
    family: "calendar",
    line: "Honestly, I answered 63 emails about the work instead of doing the work, which felt productive until now.",
    scores: { funny: 7, honest: 9, recognisable: 9, bossSafe: 7, concise: 7 },
    note: "63 is a good anchor; twist is soft",
  },
  // --- file-version farce: final_v7 energy ---
  {
    family: "versions",
    line: "Sorry, 'final_v7' took until 6 p.m. to admit it was final_v2 with better fonts.",
    scores: { funny: 8, honest: 7, recognisable: 8, bossSafe: 7, concise: 9 },
    note: "fonts twist is neat, honesty is thinner",
  },
  {
    family: "versions",
    line: "I missed it because the file was called 'done' since Monday, and I believed my own filename.",
    scores: { funny: 8, honest: 8, recognisable: 8, bossSafe: 8, concise: 9 },
    note: "believed my own filename is a clean confession",
  },
  {
    family: "versions",
    line: "Sorry, I saved over the good version at 5:41 and spent the evening negotiating with the undo button.",
    scores: { funny: 7, honest: 7, recognisable: 7, bossSafe: 8, concise: 8 },
    note: "specific clock, narrower audience",
  },
  {
    family: "versions",
    line: "Honestly, there are nine drafts and none of them contains the part that was actually due.",
    scores: { funny: 7, honest: 8, recognisable: 7, bossSafe: 7, concise: 9 },
    note: "dry, but no concrete day or object to hold onto",
  },
  {
    family: "versions",
    line: "I finished it three times this week; unfortunately each finish was a different document.",
    scores: { funny: 7, honest: 6, recognisable: 7, bossSafe: 7, concise: 9 },
    note: "paradox shape, honesty feels performed",
  },
];

// Weighted total mirrors the judge order: funny first, honest next,
// recognisable after, with boss-safety and conciseness as guards.
function total(c: Candidate): number {
  const s = c.scores;
  return (
    s.funny * 3 +
    s.honest * 2.5 +
    s.recognisable * 2 +
    s.bossSafe * 1.5 +
    s.concise * 1
  );
}

const ranked = [...candidates].sort((a, b) => total(b) - total(a));
const topFive = ranked.slice(0, 5);

// Pairwise tournament among the top five. Each verdict records why
// the winner beats the loser on the judge's criteria, in order:
// acceptable excuse, funny, honest, recognisable, one-line landing.
// Keys are "winnerIndex>loserIndex" into topFive.
const verdicts: Record<string, string> = {};

function judgePair(a: number, b: number): number {
  // Deterministic stand-in for the pairwise read: compare axes in
  // judge order, funny first, honest second, recognisable third.
  const A = topFive[a].scores;
  const B = topFive[b].scores;
  const axes: (keyof Scores)[] = [
    "funny",
    "honest",
    "recognisable",
    "bossSafe",
    "concise",
  ];
  for (const axis of axes) {
    if (A[axis] !== B[axis]) return A[axis] > B[axis] ? a : b;
  }
  return a;
}

const wins = new Map<number, number>();
for (let i = 0; i < topFive.length; i++) {
  for (let j = i + 1; j < topFive.length; j++) {
    const w = judgePair(i, j);
    const l = w === i ? j : i;
    wins.set(w, (wins.get(w) ?? 0) + 1);
    verdicts[`${w}>${l}`] =
      `funny ${topFive[w].scores.funny}v${topFive[l].scores.funny}, ` +
      `honest ${topFive[w].scores.honest}v${topFive[l].scores.honest}`;
  }
}

const tournamentWinner = [...wins.entries()].sort(
  (a, b) => b[1] - a[1],
)[0][0];
const winner = topFive[tournamentWinner];

// Three compressions of the winner. The kept version must stay in
// 75-140 chars, keep the Tuesday anchor, keep the apology so a boss
// can accept it, and keep "official" as the deadpan last word.
const compressions: { label: string; line: string; verdict: string }[] = [
  {
    label: "full",
    line: "Sorry, I called it 'nearly done' from Tuesday because opening the file would have made 'not started' official.",
    verdict: "kept: apology, Tuesday anchor, twist lands last",
  },
  {
    label: "tight",
    line: "I said 'nearly done' since Tuesday because opening the file would make 'not started' official.",
    verdict: "rejected: drops the apology, reads colder to a boss",
  },
  {
    label: "short",
    line: "Sorry, 'nearly done' since Tuesday meant 'not started', just unofficially.",
    verdict: "rejected: twist survives but the file detail is lost",
  },
];

const finalLine = compressions[0].line;

// Self-checks: the gate, the length band, one line, anchor present.
function check(condition: boolean, message: string): void {
  if (!condition) throw new Error(`self-check failed: ${message}`);
}

check(candidates.length >= 20, "at least 20 candidates");
check(
  new Set(candidates.map((c) => c.family)).size >= 4,
  "at least 4 idea families",
);
check(winner.line === finalLine, "final line is the tournament winner");
check(finalLine.length >= 1 && finalLine.length <= 280, "gate 1-280 chars");
check(finalLine.length >= 75 && finalLine.length <= 140, "band 75-140 chars");
check(!finalLine.includes("\n"), "exactly one line");
check(finalLine.trim().length > 0, "not only white space");
check(finalLine.includes("Tuesday"), "concrete anchor kept");
check(finalLine.endsWith("official."), "deadpan twist closes the line");

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), finalLine + "\n", "utf8");

console.log(`candidates: ${candidates.length} across 4 families`);
console.log(
  `top five: ${topFive.map((c) => `${c.family}(${total(c)})`).join(", ")}`,
);
console.log(`tournament wins: ${[...wins.values()].join("/")}`);
console.log(`final (${finalLine.length} chars): ${finalLine}`);
