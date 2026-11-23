/* Curiosity Block: a short lesson, then a puzzle with a known answer. The player writes their reasoning first,
   the app reveals the answer, and the player scores their own attempt. Pure logic; numbers live in config.ts. */
import { CURIOSITY } from "./config.js";
import { dkey } from "./dates.js";
import { PUZZLES, PUZZLE_BY, TOPICS, type Puzzle } from "./puzzles.js";
import type { CuriosityAttempt, CuriosityRun, PuzzleScore } from "./types.js";

export const SCORES: PuzzleScore[] = ["both", "answer", "method", "neither"];

/** What each self-score means, in the words shown on the buttons. */
export const SCORE_LABEL: Record<PuzzleScore, { title: string; sub: string }> = {
  both: { title: "Got both", sub: "Right answer, sound reasoning" },
  answer: { title: "Right answer, shaky reasoning", sub: "I landed on it, but couldn't fully explain why" },
  method: { title: "Right reasoning, wrong answer", sub: "I had the method but slipped on the result" },
  neither: { title: "Missed it", sub: "Now I know" },
};

/* ---------- stored data ---------- */

export function normalizeAttempt(raw: unknown): CuriosityAttempt | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Partial<CuriosityAttempt>;
  if (typeof a.id !== "string" || !a.id || typeof a.puzzle !== "string" || !a.puzzle) return null;
  if (!SCORES.includes(a.score as PuzzleScore)) return null;
  const level = Math.round(Number(a.level));
  return {
    id: a.id,
    puzzle: a.puzzle,
    topic: typeof a.topic === "string" ? a.topic : PUZZLE_BY[a.puzzle]?.topic ?? "",
    level: Number.isFinite(level) ? Math.min(CURIOSITY.levels, Math.max(1, level)) : 1,
    date: typeof a.date === "string" ? a.date : "",
    created: Number(a.created) || 0,
    reasoning: typeof a.reasoning === "string" ? a.reasoning.slice(0, CURIOSITY.maxChars) : "",
    score: a.score as PuzzleScore,
    xp: Math.max(0, Number(a.xp) || 0),
    ...(Number(a.u) ? { u: Number(a.u) } : {}),
  };
}

/** A stored run, checked field by field. A run for a puzzle that no longer exists means "no run". */
export function normalizeCuriosityRun(raw: unknown): CuriosityRun | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<CuriosityRun>;
  if (typeof r.puzzle !== "string" || !PUZZLE_BY[r.puzzle]) return null;
  const stage = r.stage === "lesson" || r.stage === "puzzle" || r.stage === "reveal" || r.stage === "done" ? r.stage : null;
  if (!stage) return null;
  return {
    puzzle: r.puzzle,
    stage,
    text: typeof r.text === "string" ? r.text.slice(0, CURIOSITY.maxChars) : "",
    startedAt: Number(r.startedAt) || 0,
    ...(typeof r.attempt === "string" ? { attempt: r.attempt } : {}),
  };
}

/* ---------- the ladder ---------- */

const oldestFirst = (a: CuriosityAttempt[]) => [...a].sort((x, y) => x.created - y.created);

/**
 * The difficulty rung to serve next. It starts at 1, climbs after `climbAfter` right answers in a row
 * ("both" or "answer"), drops one rung on a miss, and holds still on a "method" result, which is half right.
 */
export function targetLevel(attempts: CuriosityAttempt[]): number {
  let level = 1;
  let run = 0;
  for (const a of oldestFirst(attempts)) {
    if (a.score === "both" || a.score === "answer") {
      run++;
      if (run >= CURIOSITY.climbAfter) {
        level = Math.min(CURIOSITY.levels, level + 1);
        run = 0;
      }
    } else if (a.score === "neither") {
      level = Math.max(1, level - 1);
      run = 0;
    }
  }
  return level;
}

/** Pick the next puzzle: the rung you're on, a topic you haven't just had, and nothing repeated until the bank is used up. */
export function pickPuzzle(attempts: CuriosityAttempt[], rnd: () => number = Math.random, bank: Puzzle[] = PUZZLES): Puzzle | null {
  if (!bank.length) return null;
  const sorted = oldestFirst(attempts);
  const lastTopic = sorted.length ? sorted[sorted.length - 1].topic : "";
  const last = new Map<string, number>();
  sorted.forEach((a, i) => last.set(a.puzzle, i));

  // Maths-heavy puzzles are a rare hard mode: one in every `mathEvery`, and only from the top rung.
  const sinceMath = (() => {
    let n = 0;
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (PUZZLE_BY[sorted[i].puzzle]?.mathy) break;
      n++;
    }
    return n;
  })();
  const level = targetLevel(attempts);
  const mathDue = level >= CURIOSITY.levels && sinceMath >= CURIOSITY.mathEvery - 1;
  const eligible = bank.filter((p) => (p.mathy ? mathDue : true));
  const pool = eligible.length ? eligible : bank;

  // Fresh puzzles first. Once the bank is used up, the one seen longest ago comes round again.
  const unseen = pool.filter((p) => !last.has(p.id));
  const base = unseen.length ? unseen : [...pool].sort((a, b) => (last.get(a.id) ?? -1) - (last.get(b.id) ?? -1)).slice(0, Math.max(1, Math.ceil(pool.length / 3)));
  // Nearest rung to the target, then a different topic from the last one if there is a choice.
  const gap = (p: Puzzle) => Math.abs(p.level - level);
  const best = Math.min(...base.map(gap));
  let cands = base.filter((p) => gap(p) === best);
  const fresher = cands.filter((p) => p.topic !== lastTopic);
  if (fresher.length) cands = fresher;
  return cands[Math.min(cands.length - 1, Math.floor(rnd() * cands.length))];
}

/* ---------- XP ---------- */

export const todayAttempts = (attempts: CuriosityAttempt[], now: Date = new Date()) => attempts.filter((a) => a.date === dkey(now));

/** Does this puzzle still pay XP today? The first `dailyPaid` do; later ones are saved but pay nothing. */
export const paysToday = (attempts: CuriosityAttempt[], now: Date = new Date()) => todayAttempts(attempts, now).length < CURIOSITY.dailyPaid;

export interface CuriosityXp {
  total: number;
  parts: { label: string; xp: number }[];
}

/** XP for a scored attempt. Writing the reasoning always pays; being right adds a bit, and sound method adds more. */
export function xpFor(score: PuzzleScore, level: number, paid: boolean): CuriosityXp {
  if (!paid) return { total: 0, parts: [] };
  const parts = [
    { label: "Reasoning", xp: CURIOSITY.attemptXp },
    { label: "Lesson", xp: CURIOSITY.lessonXp },
  ];
  if (score === "both" || score === "answer") parts.push({ label: "Answer", xp: CURIOSITY.answerXp });
  if (score === "both" || score === "method") parts.push({ label: "Method", xp: CURIOSITY.methodXp });
  if (level >= CURIOSITY.levels) parts.push({ label: "Hard rung", xp: CURIOSITY.hardXp });
  return { total: parts.reduce((s, p) => s + p.xp, 0), parts };
}

/** The reveal opens only after a real attempt, so you can't skip the thinking. */
export const canLockIn = (text: string): boolean => text.trim().length >= CURIOSITY.minChars;

/** Build the saved attempt for a finished puzzle. */
export function makeAttempt(id: string, puzzle: Puzzle, reasoning: string, score: PuzzleScore, xp: number, now: Date = new Date()): CuriosityAttempt {
  return {
    id,
    puzzle: puzzle.id,
    topic: puzzle.topic,
    level: puzzle.level,
    date: dkey(now),
    created: now.getTime(),
    reasoning: reasoning.trim().slice(0, CURIOSITY.maxChars),
    score,
    xp,
  };
}

/* ---------- the map ---------- */

export interface TopicNode {
  topic: string;
  label: string;
  attempts: number;
  /** Attempts scored "both" or "answer". */
  right: number;
  /** Distinct puzzles tried in this topic, and how many the bank holds. */
  tried: number;
  total: number;
}

export interface Link {
  tag: string;
  /** Puzzle titles, in the order they were attempted. */
  puzzles: string[];
}

/** One node per topic you've touched, for the Map view. */
export function topicNodes(attempts: CuriosityAttempt[], bank: Puzzle[] = PUZZLES): TopicNode[] {
  const out: TopicNode[] = [];
  for (const topic of Object.keys(TOPICS)) {
    const mine = attempts.filter((a) => a.topic === topic);
    if (!mine.length) continue;
    out.push({
      topic,
      label: TOPICS[topic as keyof typeof TOPICS],
      attempts: mine.length,
      right: mine.filter((a) => a.score === "both" || a.score === "answer").length,
      tried: new Set(mine.map((a) => a.puzzle)).size,
      total: bank.filter((p) => p.topic === topic).length,
    });
  }
  return out.sort((a, b) => b.attempts - a.attempts);
}

/** Ideas that tie two or more of the puzzles you've done together. Those are the lines on the map. */
export function links(attempts: CuriosityAttempt[]): Link[] {
  const byTag = new Map<string, string[]>();
  const seen = new Set<string>();
  for (const a of oldestFirst(attempts)) {
    const p = PUZZLE_BY[a.puzzle];
    if (!p || seen.has(p.id)) continue;
    seen.add(p.id);
    for (const t of p.tags) byTag.set(t, [...(byTag.get(t) ?? []), p.title]);
  }
  return [...byTag.entries()]
    .filter(([, titles]) => titles.length >= 2)
    .map(([tag, puzzles]) => ({ tag, puzzles }))
    .sort((a, b) => b.puzzles.length - a.puzzles.length || a.tag.localeCompare(b.tag));
}

/** Other puzzles you've done that share an idea with this one, for the line shown right after scoring. */
export function relatedDone(puzzle: Puzzle, attempts: CuriosityAttempt[]): { tag: string; title: string }[] {
  const out: { tag: string; title: string }[] = [];
  const seen = new Set<string>([puzzle.id]);
  for (const a of oldestFirst(attempts)) {
    const o = PUZZLE_BY[a.puzzle];
    if (!o || seen.has(o.id)) continue;
    const shared = o.tags.find((t) => puzzle.tags.includes(t));
    if (shared) {
      seen.add(o.id);
      out.push({ tag: shared, title: o.title });
    }
  }
  return out;
}

export function stats(attempts: CuriosityAttempt[], now: Date = new Date()) {
  const week = now.getTime() - 7 * 864e5;
  return {
    total: attempts.length,
    today: todayAttempts(attempts, now).length,
    week: attempts.filter((a) => a.created >= week).length,
    level: targetLevel(attempts),
  };
}
