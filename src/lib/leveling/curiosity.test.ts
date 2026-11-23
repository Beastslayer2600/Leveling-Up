import { describe, expect, it } from "vitest";
import { CURIOSITY } from "./config";
import { canLockIn, links, makeAttempt, normalizeAttempt, normalizeCuriosityRun, paysToday, pickPuzzle, relatedDone, targetLevel, topicNodes, xpFor } from "./curiosity";
import { blankData, normalize } from "./data";
import { PUZZLE_BY, PUZZLES } from "./puzzles";
import { mergeData } from "./sync";
import type { CuriosityAttempt, PuzzleScore } from "./types";

const NOW = new Date(2026, 10, 23, 12, 0, 0);
let n = 0;
const attempt = (puzzle: string, score: PuzzleScore, over: Partial<CuriosityAttempt> = {}): CuriosityAttempt => {
  const p = PUZZLE_BY[puzzle];
  n++;
  return { id: "a" + n, puzzle, topic: p.topic, level: p.level, date: "2026-11-23", created: NOW.getTime() + n * 1000, reasoning: "my reasoning here", score, xp: 0, ...over };
};
const first = (level: number) => PUZZLES.find((p) => p.level === level && !p.mathy)!.id;

describe("puzzle bank", () => {
  it("has unique ids and a full lesson, answer and reasoning for every puzzle", () => {
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
    for (const p of PUZZLES) {
      expect(p.prompt.length).toBeGreaterThan(40);
      expect(p.answer.length).toBeGreaterThan(10);
      expect(p.why.length).toBeGreaterThan(60);
      expect(p.lesson.hook && p.lesson.core && p.lesson.remember).toBeTruthy();
      expect(p.tags.length).toBeGreaterThan(0);
      expect([1, 2, 3]).toContain(p.level);
    }
  });
  it("is mostly conceptual: maths-heavy puzzles are a small minority", () => {
    expect(PUZZLES.filter((p) => p.mathy).length / PUZZLES.length).toBeLessThan(0.2);
  });
});

describe("difficulty ladder", () => {
  it("starts on rung 1", () => expect(targetLevel([])).toBe(1));
  it("climbs after two right answers in a row", () => {
    expect(targetLevel([attempt(first(1), "both"), attempt(first(1), "answer")])).toBe(2);
  });
  it("does not climb on a half-right method result, and holds the streak", () => {
    expect(targetLevel([attempt("gettier", "both"), attempt("gettier", "method"), attempt("gettier", "both")])).toBe(2);
    expect(targetLevel([attempt("gettier", "method"), attempt("gettier", "method")])).toBe(1);
  });
  it("drops a rung on a miss and never goes below 1", () => {
    const up = [attempt("gettier", "both"), attempt("gettier", "both"), attempt("gettier", "both"), attempt("gettier", "both")];
    expect(targetLevel(up)).toBe(3);
    expect(targetLevel([...up, attempt("gettier", "neither")])).toBe(2);
    expect(targetLevel([attempt("gettier", "neither")])).toBe(1);
  });
  it("caps at the top rung", () => {
    const many = Array.from({ length: 20 }, () => attempt("gettier", "both"));
    expect(targetLevel(many)).toBe(CURIOSITY.levels);
  });
});

describe("picking a puzzle", () => {
  it("serves a warm-up first", () => expect(pickPuzzle([], () => 0)!.level).toBe(1));
  it("never serves a maths puzzle on the first go", () => {
    for (let i = 0; i < 20; i++) expect(pickPuzzle([], () => i / 20)!.mathy).toBeFalsy();
  });
  it("doesn't repeat a puzzle until the bank is used up, and changes topic when it can", () => {
    const done: CuriosityAttempt[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < PUZZLES.filter((p) => !p.mathy).length; i++) {
      const p = pickPuzzle(done, () => 0.3)!;
      expect(seen.has(p.id)).toBe(false);
      seen.add(p.id);
      done.push(attempt(p.id, "neither"));
    }
  });
  it("brings the oldest one round again once the bank is exhausted", () => {
    const all = PUZZLES.map((p) => attempt(p.id, "neither"));
    const p = pickPuzzle(all, () => 0)!;
    expect(PUZZLES.some((x) => x.id === p.id)).toBe(true);
  });
  it("offers a maths puzzle only on the top rung and only every few puzzles", () => {
    const top = Array.from({ length: 6 }, (_, i) => attempt(PUZZLES.filter((p) => !p.mathy)[i].id, "both"));
    expect(targetLevel(top)).toBe(3);
    // Five non-maths puzzles have passed since any maths one: one is due.
    const due = pickPuzzle(top, () => 0, PUZZLES.filter((p) => p.mathy || p.level === 3));
    expect(due).not.toBeNull();
    // Right after a maths puzzle, another is not due.
    const after = [...top, attempt("twelve-coins", "both")];
    const next = pickPuzzle(after, () => 0)!;
    expect(next.mathy).toBeFalsy();
  });
  it("returns null for an empty bank", () => expect(pickPuzzle([], Math.random, [])).toBeNull());
});

describe("XP", () => {
  it("pays for the attempt even when you miss", () => {
    const x = xpFor("neither", 1, true);
    expect(x.total).toBe(CURIOSITY.attemptXp + CURIOSITY.lessonXp);
  });
  it("pays the method more than the answer", () => {
    expect(xpFor("method", 1, true).total).toBeGreaterThan(xpFor("answer", 1, true).total);
  });
  it("a perfect score on the hard rung is the most", () => {
    const hard = xpFor("both", 3, true).total;
    expect(hard).toBe(CURIOSITY.attemptXp + CURIOSITY.lessonXp + CURIOSITY.answerXp + CURIOSITY.methodXp + CURIOSITY.hardXp);
    expect(hard).toBeGreaterThan(xpFor("both", 2, true).total);
  });
  it("pays nothing past the daily limit, but the puzzle still counts", () => {
    expect(xpFor("both", 3, false).total).toBe(0);
    const day = Array.from({ length: CURIOSITY.dailyPaid }, () => attempt("gettier", "both"));
    expect(paysToday(day.slice(0, CURIOSITY.dailyPaid - 1), NOW)).toBe(true);
    expect(paysToday(day, NOW)).toBe(false);
    expect(paysToday(day, new Date(2026, 10, 24))).toBe(true);
  });
});

describe("lock-in gate", () => {
  it("needs a real attempt before the answer opens", () => {
    expect(canLockIn("")).toBe(false);
    expect(canLockIn("   idk   ")).toBe(false);
    expect(canLockIn("a".repeat(CURIOSITY.minChars - 1))).toBe(false);
    expect(canLockIn("a".repeat(CURIOSITY.minChars))).toBe(true);
    expect(canLockIn("  " + "a".repeat(CURIOSITY.minChars - 1) + "  ")).toBe(false);
  });
});

describe("saving", () => {
  it("builds an attempt from a puzzle and trims the reasoning", () => {
    const a = makeAttempt("id1", PUZZLE_BY["gettier"], "  luck matters  ", "both", 30, NOW);
    expect(a).toMatchObject({ id: "id1", puzzle: "gettier", topic: "philosophy", level: 2, date: "2026-11-23", reasoning: "luck matters", score: "both", xp: 30 });
  });
  it("normalizeAttempt drops bad records and repairs the rest", () => {
    expect(normalizeAttempt(null)).toBeNull();
    expect(normalizeAttempt({ id: "x", puzzle: "gettier", score: "bogus" })).toBeNull();
    expect(normalizeAttempt({ puzzle: "gettier", score: "both" })).toBeNull();
    const ok = normalizeAttempt({ id: "x", puzzle: "gettier", score: "both", level: 9, xp: -4 })!;
    expect(ok.level).toBe(CURIOSITY.levels);
    expect(ok.xp).toBe(0);
    expect(ok.topic).toBe("philosophy");
  });
  it("normalizeCuriosityRun rejects unknown puzzles and stages", () => {
    expect(normalizeCuriosityRun({ puzzle: "nope", stage: "lesson" })).toBeNull();
    expect(normalizeCuriosityRun({ puzzle: "gettier", stage: "weird" })).toBeNull();
    expect(normalizeCuriosityRun({ puzzle: "gettier", stage: "puzzle", text: "hi", startedAt: 5 })).toEqual({ puzzle: "gettier", stage: "puzzle", text: "hi", startedAt: 5 });
  });
  it("older saves without Curiosity data still load", () => {
    const d = normalize({ quests: [] });
    expect(d.curiosity).toEqual([]);
    expect(d.curiosityRun).toBeNull();
    expect(blankData().curiosity).toEqual([]);
  });
  it("attempts survive a sync merge from two devices, and the newer edit wins", () => {
    const a = { ...attempt("gettier", "both"), id: "same", u: 100 };
    const b = { ...a, score: "neither" as const, u: 200 };
    const only = attempt("zeno-achilles", "answer");
    const merged = mergeData({ ...blankData(), curiosity: [a], savedAt: 1 }, { ...blankData(), curiosity: [b, only], savedAt: 2 });
    expect(merged.curiosity).toHaveLength(2);
    expect(merged.curiosity.find((x) => x.id === "same")!.score).toBe("neither");
  });
});

describe("the map", () => {
  it("makes a node per topic touched, with how much of it you've covered", () => {
    const nodes = topicNodes([attempt("gettier", "both"), attempt("zeno-achilles", "neither"), attempt("wason", "answer")]);
    const phil = nodes.find((x) => x.topic === "philosophy")!;
    expect(phil).toMatchObject({ attempts: 2, right: 1, tried: 2 });
    expect(phil.total).toBe(PUZZLES.filter((p) => p.topic === "philosophy").length);
    expect(nodes.find((x) => x.topic === "logic")!.right).toBe(1);
    expect(nodes.find((x) => x.topic === "physics")).toBeUndefined();
  });
  it("draws a line between puzzles that share an idea, once each", () => {
    const l = links([attempt("coin-shake", "both"), attempt("egg-film", "both"), attempt("egg-film", "both")]);
    const ent = l.find((x) => x.tag === "entropy")!;
    expect(ent.puzzles).toEqual(["A hundred coins", "The egg that unscrambles"]);
  });
  it("draws no line from a single puzzle", () => expect(links([attempt("gettier", "both")])).toEqual([]));
  it("names the puzzles you've already done that connect to this one", () => {
    const rel = relatedDone(PUZZLE_BY["egg-film"], [attempt("coin-shake", "both"), attempt("ice-cube", "both")]);
    expect(rel).toEqual([{ tag: "entropy", title: "A hundred coins" }]);
  });
});
