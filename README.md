# Leveling Up

A game-style life tracker with a dark "night ops" HUD. Missions earn XP and levels, and the app also tracks a daily Bible virtue, body and gym, social life, a money ledger with good and bad calls, a character sheet, your own skills to level up and 41 achievements.

Anyone can make it their own: on first run (and any time from **Character → Customize**) each player picks their currency, kg or lb, which modules to show (Faith, Journal, Body, Social, Money), and renames or switches off mission categories. Settings sync with the rest of the log.

It's an installable web app (PWA) that works offline. It runs on a laptop and on a phone.

## Tabs

- **Missions:** daily ops, one-off quests and tracked targets with weekly or monthly resets, plus the daily virtue (25 virtues, rotating by day of year) and the 7-day Release Reset questline.
- **Body:** gym sessions with automatic PB detection and an estimated 1RM (Epley), cardio, steps, weight trend and meals.
- **Social:** posts, catch-ups and events, plus how long since you last saw each group of friends.
- **Money:** a monthly ledger, the share of good calls and spending by category.
- **Skills:** add anything you want to get better at (Rubik's cube, chess, guitar, typing…). Each skill has its own level and rank from practice time, a weekly practice target, a practice streak and hour milestones. Optionally track a result (solve time, rating, wpm, grade) with PBs, a goal and a trend chart, ranked against a competitive standard: WCA 3x3x3 sub-X tiers up to the SA record, the Chess SA Elo rating with FIDE title levels, UNISA music grades, CEFR language levels and typing benchmarks, or a ladder you write yourself. Time-based skills get a solve timer. Speedcubing skills pick a WCA event (2x2 to 7x7, OH, blindfolded, Pyraminx, Skewb, Megaminx, Square-1, Clock), each with its own scrambles, sub-X ladder and ranked format (ao5, or mo3 for 6x6, 7x7 and blindfolded), plus 15-second inspection (+2 past 15, DNF past 17) and +2/DNF penalties.
- **Skill analytics:** practice time by week for every skill. Cubes add then-vs-now (first 12 solves, 30 days ago, latest 12), a solve-trend chart with rolling averages and best-so-far, this week vs last, the spread of your times and a session table. Chess adds a game log with reviews (result, colour, time control, opening, opponent rating, accuracy, blunders, key moment, lesson): rating chart, record by colour and time control, performance rating, score against Elo expectation, accuracy trend, openings and your lessons. A game pays 8 XP and a written review 12 more, whatever the result.
- **Character:** attributes that grow from XP, your current chapter, skills, abilities, achievements and backup/restore.

## Daily Rhythm

Two short daily quests, each shown one step at a time on a full-screen page built for a phone. Nothing in them ever takes XP away.

- **Morning Sequence** (`/today/morning`): Drink, Make bed, Room reset, Food + daylight, Briefing. One tap completes a step. Room reset runs a countdown and completes by itself. **Low day** reduces it to Drink + Make bed and still counts as a kept day. One missed day pauses the streak; two in a row reset it.
- **Evening Debrief** (`/today/debrief`): what got done, one feeling (saved to the Journal), a quick daily record, Home or Office tomorrow, tomorrow's main quest and three must-dos, a prep checklist, and the wake and screens-down times. It makes every choice the morning needs. If it's skipped, the morning still works: Home by default, and a short list to pick a main quest from.
- **Office days:** a 5-minute room reset and a sixth step, "Leave by HH:MM". The wake time moves earlier for that one day only when it has to.
- **Weekly review** (`/today/week`): mornings kept, debriefs completed, first-tap times against the wake time, and seven-day lines for the daily record beside the previous four-week average. Information only. The record exports as CSV and the page prints.
- **Build cap:** a new daily op can be added once every 14 days. Sooner than that, the app shows when the next slot opens and offers to park the idea in a Later list. Editing and removing is never blocked.
- **iPhone Shortcuts:** point "when alarm is stopped, open URL" at `https://<your site>/today/morning`, and a 21:30 automation at `/today/debrief`.
- **Tuning:** every time, XP amount and threshold is in [`src/lib/leveling/config.ts`](src/lib/leveling/config.ts).

It can be switched off under **Character → Customize**.

## Focus Sessions

Open **Focus Session** from the Missions tab (or go to `#today/focus`). A session is three blocks of work, 20 minutes each by default. Before it starts you name what each block is for, for example Admin, Content or Outreach, and you can rename any block at any time.

- **Overtime:** when a work block reaches zero the clock keeps counting up. Tap **Finish** when you're really done.
- **Breaks:** a break is half the work you actually did, to the nearest 30 seconds. 20 minutes of work earns a 10 minute break and 30 earns 15. The next block still plans 20 minutes. If you finish early, the setting decides whether the break shortens in proportion or stays at the planned minimum.
- **Controls:** pause and resume, finish early, skip the break, end the session. A sound and a vibration mark the end of each work block and each break, and the screen always names the phase: Work, Overtime, Break or Break over.
- **Saved:** every finished block keeps its label, planned and actual time, overtime and break taken. The summary shows total focused time, per-task totals and overtime, and History shows daily and weekly totals.
- **XP:** each block pays up to 20 XP to Mind (in proportion to the time worked, nothing extra for overtime), plus a 25 XP bonus for completing all three blocks. Tune every number in `src/lib/leveling/config.ts`.
- **Accurate in the background:** the timer stores timestamps and works the time out from the clock whenever it looks, so a locked screen or a background tab can't make it drift. Sounds and vibration only play while the app is awake, so when you come back after a boundary has passed it tells you how long ago it ended.

## Curiosity Block

Open **Curiosity Block** from the Missions tab (or go to `#today/curiosity`). Each block has two parts, built to fill the gaps when you're bored with something that makes you think.

- **The lesson:** a short teach on the idea behind the puzzle: a hook, the core idea and one line to hold on to. It never gives away the answer.
- **The puzzle:** a question with a known, defensible answer. You write your reasoning first. The answer stays hidden until you've written at least 20 characters, so you can't skip the thinking. A rough attempt is enough, and you can ask for a hint.
- **The reveal:** the answer, why it works, and what you wrote, side by side. Then you score yourself honestly: **Got both**, **Right answer, shaky reasoning**, **Right reasoning, wrong answer** or **Missed it**.
- **XP (Mind):** 10 for the reasoning and 5 for the lesson, whatever the result, plus 5 for a right answer, 10 for sound method and 5 more on the hardest rung. A miss still pays 15. The first three puzzles a day pay XP; later ones are saved and still count for the map.
- **Difficulty ladder:** Warm-up, Stretch, Hard. Two right answers in a row climb a rung, a miss drops one, and a "right reasoning, wrong answer" holds still. Puzzles don't repeat until the bank is used up, and the topic changes where it can.
- **Mostly conceptual:** philosophy, physics intuition, logic and reasoning, mind and memory, and language. Maths-heavy puzzles are a rare hard mode: only on the top rung, and about one in five.
- **The map:** every finished puzzle becomes a node under its topic, and puzzles that share an idea (entropy, evidence, knowledge, the comparative method) are tied together. The Map view shows topic coverage, the connections and your recent attempts.
- **Saved as you type:** your reasoning is kept on the device while you write, so closing the app mid-puzzle loses nothing. Attempts sync with the rest of the log.

**Adding puzzles:** append an object to `PUZZLES` in [`src/lib/leveling/puzzles.ts`](src/lib/leveling/puzzles.ts) with a unique `id`, a `level` of 1 to 3, a `prompt`, an `answer`, the reasoning in `why`, a short `lesson` and some `tags`. Tags draw the lines on the map. Every number (XP, the daily limit, the minimum length, how fast the ladder climbs) is in `CURIOSITY` in [`config.ts`](src/lib/leveling/config.ts).

## Rules

- Player levels cost 100 × L XP to go from level L to L+1. Category levels cost 50 × L.
- Ticking a mission pays its XP, and unticking it takes the XP back. Hitting a tracked target pays a 2× bonus.
- A gym session pays 30 XP, plus 40 for each PB.
- Each achievement pays 50 XP.
- Skill practice pays half an XP a minute (3 to 60 XP a session) to the category you pick for that skill, plus 25 for a new best result. Your first result is the baseline. Skill levels cost 30 × L XP (LV5 ≈ 10 hours, LV10 ≈ 45 hours).
- A quest with steps shows its first unfinished step as the next step. Finishing the last step completes the quest.
- Each Morning Sequence step pays 10 XP (8 Vitality + 2 Discipline; the Briefing pays 10 Discipline). Starting within 20 minutes of the wake time adds 15, and finishing all five within 45 minutes adds 25.

All of the game logic is pure and tested, in [`src/lib/leveling/`](src/lib/leveling).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # logic tests
npm run build    # static site in dist/
```

### Local missions

To load a batch of missions into your local copy, copy `src/missions.example.json` to `src/missions.local.json` and edit it. `npm run dev` adds any missions from that file that aren't already in your log, and doesn't bring back ones you've deleted. A mission can carry `"main": true`, a `"nextStep"` or a list of `"steps"`, and `"unlockAfter"` / `"startFrom"` to stay off the board until later.

The same file can be loaded on any device, including the deployed app, with **Character → Profile & data → Import missions**. The file is git-ignored, so client names stay out of the repo, and the production build doesn't include it.

## Install as an app

- **Windows (Chrome or Edge):** open the site, then choose **Install app** in the address bar.
- **iPhone (Safari):** tap **Share**, then **Add to Home Screen**.

## Sync and sign-in

When the server has a database, the app asks you to sign in or create an account. Anyone can sign up, and each account has its own log, journal and voice notes, synced between that person's devices. Signing out clears the log from that device, so people can share a phone or laptop.

- **Vercel environment variables:**
  - `DATABASE_URL`: Postgres. Neon, connected through Vercel's Storage tab, sets this for you.
  - `AUTH_SECRET`: a long random string that signs the session cookie.
  - `OWNER_EMAIL`: optional. Your own account's email: XP events from other apps go to it, and it can always sign up even when an invite code is set.
  - `INVITE_CODE`: optional. When set, new accounts need this code to sign up. Leave it unset to let anyone sign up.
  - `EVENT_TOKEN`: the bearer token other apps use to send XP events.
  - `SUMMARY_TOKEN`: optional. The bearer token your Front Desk uses to read today's summary (`GET /api/summary`): level, streak, today's missions, main quest, must-dos and the Morning Sequence. Read only; no journal, money, body, social or faith data.
  - `TIME_ZONE`: optional. The day boundary for that summary. Default `Africa/Johannesburg`.
  - `ANTHROPIC_API_KEY`: optional, and switches on the coach.
- **Without `DATABASE_URL`:** the app keeps working on each device on its own.
- **Testing locally:** `npm run dev` serves the same API from an in-memory Postgres.

## On a Windows PC

Open the site in Edge or Chrome and choose **Install app**. Or create a shortcut that runs `msedge.exe --app=<your site URL>`, which gives the app its own window and icon.

## Your data

- Every change is saved on the device first, then synced to the server when you're signed in.
- No personal data, keys or seed files belong in this repo, and `.gitignore` blocks backups, `.env` files and `*.local.*` files.
- **Character → Profile & data → Back up** saves a JSON file. Keep it outside this folder.
- **Restore** loads a backup on another device. It replaces that device's log.

## Coach (optional)

The coach shows on the Missions tab once you're signed in. It runs on the server (`/api/coach`) and needs `ANTHROPIC_API_KEY` in Vercel. The key stays on the server, never in the app.

The app builds its prompt from your own profile and recent logs (`src/lib/leveling/coach.ts`). It never sends your release plan. The server allows 5 coach calls a day.

## Integrations

[`events.ts`](src/lib/leveling/events.ts) is the single entry point for activity from other apps, such as an adjudication report or a closed case.

- Only an event type, a category, a count and a date cross over. Names, IDs and notes never do.
- Every event carries an idempotency key, so the same event never pays twice.
