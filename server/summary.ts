import { dkey } from "../src/lib/leveling/dates.js";
import { isDone, locked, nextStepOf } from "../src/lib/leveling/missions.js";
import { morningSteps, morningStatus } from "../src/lib/leveling/rhythm.js";
import { levelOf, liveStreak, PLAYER_BASE, rankOf } from "../src/lib/leveling/xp.js";
import type { Data, Quest } from "../src/lib/leveling/types.js";

/**
 * A short, read-only picture of today for the owner's Front Desk. Game facts
 * only: level, streak, today's missions, the main quest and must-dos, and the
 * Morning Sequence. No journal, money, body, social, faith or coach text.
 */
export type Summary = {
  date: string;
  level: number;
  rank: string;
  xp: number;
  xpIntoLevel: number;
  xpForLevel: number;
  streak: number;
  xpToday: number;
  morning: { status: "full" | "low" | "open"; done: number; of: number };
  mainQuest: { title: string; nextStep: string; done: boolean } | null;
  mustDos: { title: string; done: boolean }[];
  dailies: { title: string; done: boolean }[];
  openQuests: number;
  overdue: { title: string; due: string }[];
  focusMinutesToday: number;
};

/** Wall-clock "now" in a time zone, as a Date whose local fields read that zone's time. */
export function zonedNow(timeZone: string, at: Date = new Date()): Date {
  try {
    return new Date(at.toLocaleString("en-US", { timeZone }));
  } catch {
    return at;
  }
}

const cut = (s: unknown, n = 120) => String(s ?? "").slice(0, n);

export function summarize(doc: Partial<Data> | null, now: Date): Summary | null {
  if (!doc || typeof doc !== "object" || !doc.stats) return null;
  const date = dkey(now);
  const quests: Quest[] = Array.isArray(doc.quests) ? doc.quests : [];
  const tomb = doc.tomb || {};
  const live = quests.filter((q) => q && !tomb[q.id] && !locked(q, quests, now));
  const byId = new Map(live.map((q) => [q.id, q]));
  const day = (doc.rhythm || []).find((d) => d.id === date);
  const steps = day ? morningSteps(day) : [];
  const lv = levelOf(doc.stats.xp || 0, PLAYER_BASE);
  const main = day?.plan?.mainQuestId ? byId.get(day.plan.mainQuestId) : undefined;
  const focusMs = (doc.focusSlots || [])
    .filter((s) => typeof s.endedAt === "number" && dkey(new Date(s.endedAt)) === date)
    .reduce((n, s) => n + (Number(s.actualMs) || 0), 0);
  return {
    date,
    level: lv.level,
    rank: rankOf(lv.level),
    xp: doc.stats.xp || 0,
    xpIntoLevel: lv.into,
    xpForLevel: lv.need,
    streak: liveStreak(doc.stats, now),
    xpToday: doc.stats.dayKey === date ? doc.stats.dayXp || 0 : 0,
    morning: { status: morningStatus(day), done: day ? steps.filter((s) => day.morning.steps[s.id]).length : 0, of: steps.length || 5 },
    mainQuest: main ? { title: cut(main.title), nextStep: cut(nextStepOf(main)), done: isDone(main, now) } : null,
    mustDos: (day?.plan?.mustDoIds || []).map((id) => byId.get(id)).filter((q): q is Quest => !!q).slice(0, 5).map((q) => ({ title: cut(q.title), done: isDone(q, now) })),
    dailies: live.filter((q) => q.kind === "daily").slice(0, 20).map((q) => ({ title: cut(q.title), done: isDone(q, now) })),
    openQuests: live.filter((q) => q.kind === "quest" && !q.done).length,
    overdue: live.filter((q) => q.kind === "quest" && !q.done && q.due && q.due < date).slice(0, 5).map((q) => ({ title: cut(q.title), due: q.due! })),
    focusMinutesToday: Math.round(focusMs / 60000),
  };
}
