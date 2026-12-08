import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { authRoute, stateRoute, summaryRoute, type Deps } from "./app.js";
import { SCHEMA, type Sql } from "./db.js";
import { summarize, zonedNow } from "./summary.js";
import { blankStats } from "../src/lib/leveling/xp.js";
import type { Data } from "../src/lib/leveling/types.js";

const env = { AUTH_SECRET: "test-secret-0123456789abcdef0123456789", OWNER_EMAIL: "owner@example.com", SUMMARY_TOKEN: "sum-token-abcdefghijklmnop", TIME_ZONE: "Africa/Johannesburg" };
const NOW = new Date(2026, 11, 8, 9, 0); // Tue 8 Dec 2026, 09:00 local

function doc(): Partial<Data> {
  const stats = { ...blankStats(), xp: 250, streak: 4, lastDay: "2026-12-07", dayKey: "2026-12-08", dayXp: 35 };
  return {
    stats,
    quests: [
      { id: "d1", title: "Drink water", cat: "vitality", kind: "daily", xp: 5, created: 1, doneOn: "2026-12-08" },
      { id: "d2", title: "Read 10 pages", cat: "mind", kind: "daily", xp: 5, created: 1, doneOn: "2026-12-07" },
      { id: "q1", title: "Ship the pilot proposal", cat: "clients", kind: "quest", xp: 50, created: 1, steps: [{ title: "Outline", done: true }, { title: "Draft pricing" }], main: true },
      { id: "q2", title: "Old task", cat: "admin", kind: "quest", xp: 10, created: 1, due: "2026-12-01" },
      { id: "q3", title: "Deleted", cat: "admin", kind: "quest", xp: 10, created: 1 },
    ],
    tomb: { q3: 5 },
    rhythm: [{ id: "2026-12-08", date: "2026-12-08", plan: { mainQuestId: "q1", mustDoIds: ["q2", "d2"] }, morning: { steps: { drink: 1, bed: 2 }, xp: 20 } }],
    focusSlots: [{ endedAt: NOW.getTime() - 3600_000, actualMs: 25 * 60_000 } as never],
    journal: [{ text: "private" } as never],
    money: [{ amount: 999 } as never],
  } as Partial<Data>;
}

describe("summary", () => {
  it("sums up today with game facts only", () => {
    const s = summarize(doc(), NOW)!;
    expect(s.level).toBe(2);
    expect(s.streak).toBe(4);
    expect(s.xpToday).toBe(35);
    expect(s.mainQuest).toEqual({ title: "Ship the pilot proposal", nextStep: "Draft pricing", done: false });
    expect(s.mustDos).toEqual([{ title: "Old task", done: false }, { title: "Read 10 pages", done: false }]);
    expect(s.dailies).toEqual([{ title: "Drink water", done: true }, { title: "Read 10 pages", done: false }]);
    expect(s.openQuests).toBe(2);
    expect(s.overdue).toEqual([{ title: "Old task", due: "2026-12-01" }]);
    expect(s.focusMinutesToday).toBe(25);
    expect(s.morning.done).toBe(2);
    const text = JSON.stringify(s);
    expect(text).not.toContain("private");
    expect(text).not.toContain("999");
    expect(text).not.toContain("Deleted");
  });
  it("is null before anything was synced", () => {
    expect(summarize(null, NOW)).toBeNull();
  });
  it("reads today in the owner's time zone", () => {
    const z = zonedNow("Africa/Johannesburg", new Date("2026-12-07T23:30:00Z"));
    expect(z.getDate()).toBe(8);
  });
});

describe("/api/summary", () => {
  async function setup() {
    const pg = new PGlite();
    await pg.exec(SCHEMA);
    const sql: Sql = { query: async (t, p = []) => (await pg.query(t, p)).rows as never };
    const d: Deps = { sql, env };
    const r = await authRoute(new Request("https://lu.test/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "signup", email: "owner@example.com", password: "correct horse battery" }) }), d);
    const cookie = (r.headers.get("set-cookie") || "").split(";")[0];
    return { d, cookie };
  }
  const get = (token?: string) => new Request("https://lu.test/api/summary", { headers: token ? { authorization: `Bearer ${token}` } : {} });

  it("needs the summary token, and the event token is not enough", async () => {
    const { d } = await setup();
    expect((await summaryRoute(get(), d)).status).toBe(401);
    expect((await summaryRoute(get("wrong"), d)).status).toBe(401);
    expect((await summaryRoute(get(env.SUMMARY_TOKEN), { ...d, env: { ...env, SUMMARY_TOKEN: undefined } })).status).toBe(401);
    expect((await summaryRoute(new Request("https://lu.test/api/summary", { method: "POST", headers: { authorization: `Bearer ${env.SUMMARY_TOKEN}` } }), d)).status).toBe(405);
  });
  it("returns the owner's summary once the app has synced", async () => {
    const { d, cookie } = await setup();
    expect((await (await summaryRoute(get(env.SUMMARY_TOKEN), d)).json()).summary).toBeNull();
    await stateRoute(new Request("https://lu.test/api/state", { method: "PUT", headers: { cookie, "content-type": "application/json" }, body: JSON.stringify({ baseVersion: 0, doc: doc() }) }), d);
    const r = await summaryRoute(get(env.SUMMARY_TOKEN), d);
    expect(r.status).toBe(200);
    const j = await r.json();
    expect(j.summary.level).toBe(2);
    expect(JSON.stringify(j)).not.toContain("private");
  });
});
