import type { Prefs } from "./prefs.js";

export type CatId =
  | "clients"
  | "admin"
  | "training"
  | "adjudication"
  | "social"
  | "money"
  | "faith"
  | "mind"
  | "side"
  | "vitality"
  | "discipline"
  | "emotional"
  | "personal";

export type Kind = "daily" | "quest" | "counter";
export type Period = "none" | "week" | "month";

/** One piece of a quest, about ten minutes of work. */
export interface QuestStep {
  title: string;
  mins?: number;
  done?: boolean;
  /** Finishing this step leaves the quest waiting on someone else. */
  waitingOn?: string;
  /** This step ends in a choice the player makes. */
  decision?: boolean;
}

export interface Quest {
  id: string;
  title: string;
  note?: string;
  cat: CatId;
  kind: Kind;
  /** XP for a quest/daily, or XP per step for a counter. */
  xp: number;
  created: number;
  target?: number;
  period?: Period;
  progress?: number;
  periodKey?: string;
  done?: boolean;
  doneAt?: number | null;
  doneOn?: string | null;
  due?: string;
  starter?: boolean;
  coach?: boolean;
  /** A main quest: offered first when picking the day's main quest. */
  main?: boolean;
  /** The next concrete action on this quest. With `steps`, the first unfinished step is used instead. */
  nextStep?: string;
  steps?: QuestStep[];
  /** Blocked on someone else. Cleared when the next step is done. */
  waitingOn?: string;
  /** Hidden from the board until the quest with this id is finished. */
  unlockAfter?: string;
  /** Hidden from the board until this date (YYYY-MM-DD). */
  startFrom?: string;
}

export interface SetRec {
  kg: number;
  reps: number;
}

export interface Exercise {
  name: string;
  sets: SetRec[];
}

export interface Workout {
  id: string;
  type: "gym" | "cardio";
  date: string;
  created: number;
  note: string;
  title?: string;
  ex?: Exercise[];
  activity?: string;
  mins?: number;
  km?: number | null;
  pbs: number;
  xp: number;
}

export interface Meal {
  id: string;
  meal: string;
  what: string;
  src: "home" | "bought";
  date: string;
  kcal: number | null;
  protein: number | null;
  xp: number;
  created: number;
}

export type SocialKind = "ig" | "li" | "irl" | "event";

export interface Social {
  id: string;
  kind: SocialKind;
  what: string;
  date: string;
  note: string;
  group?: string;
  eng?: number | null;
  xp: number;
  created: number;
}

export type Verdict = "good" | "neutral" | "bad";

export interface Money {
  id: string;
  dir: "in" | "out";
  amount: number;
  what: string;
  cat: string;
  date: string;
  verdict?: Verdict;
  xp: number;
  created: number;
}

export interface Day {
  id: string;
  date: string;
  steps?: number | null;
  weight?: number | null;
  goalHit?: boolean;
  xp: number;
}

export interface LogEntry {
  t: number;
  title: string;
  xp: number;
  cat: string;
}

export interface VirtueProgress {
  count: number;
  fruits: string[];
  last?: string;
  name?: string;
  streak?: number;
}

export interface Stats {
  xp: number;
  cat: Record<string, number>;
  streak: number;
  lastDay: string | null;
  dayKey: string | null;
  dayXp: number;
  dayCats: string[];
  dayHard: number;
  log: LogEntry[];
  /** Counters: missions, boss, closer, c_<category>. */
  n: Record<string, number>;
  /** Achievement id -> unlock time (ms). */
  ach: Record<string, number>;
  virtue: VirtueProgress;
  /** Idempotency keys of integration events already paid, -> time (ms). */
  events: Record<string, number>;
}

export interface ChapterLine {
  id: string;
  label: string;
  value: string;
}
export interface Skill {
  id: string;
  name: string;
  level: number;
  note: string;
}
export interface Feat {
  id: string;
  title: string;
  detail: string;
}

export interface Sheet {
  /** Player name shown on the HUD. */
  name: string;
  /** A sentence or two about you, used only to brief the coach. */
  about: string;
  chapter: ChapterLine[];
  skills: Skill[];
  feats: Feat[];
  stepGoal: number;
  kcalTarget: number | null;
  weightGoal: number | null;
}

export interface Release {
  days: Record<string, string>;
  cycles: number;
  reach: number;
  plan: Record<string, string>;
}

export interface Suggestion {
  title: string;
  why: string;
  cat: CatId;
  kind: Kind;
  target: number | null;
  period: Period;
  xp: number;
}

export interface CoachState {
  items: Suggestion[];
  at?: number;
  focus?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  created: number;
  prompt: string;
  text: string;
  /** 1 (rough) to 5 (great). */
  mood: number | null;
  /** Voice note kept in this device's IndexedDB under the entry id. */
  audio?: { mime: string; secs: number } | null;
  xp: number;
}

/** Tomorrow's choices, made in the evening debrief so the morning needs no decisions. */
export interface DayPlan {
  office?: boolean;
  /** "HH:MM" wake time for this one day, when it differs from the usual one. */
  wakeTime?: string;
  /** "HH:MM", office days only. */
  leaveBy?: string;
  breakfast?: string;
  mainQuestId?: string;
  mustDoIds?: string[];
}

/** One day's Morning Sequence progress. */
export interface MorningRun {
  /** Step id -> completion time (ms). */
  steps: Record<string, number>;
  /** Low-day mode: the quest is reduced to the low-day steps. */
  low?: boolean;
  /** When the room-reset countdown was started (ms). */
  timerAt?: number | null;
  /** When the sequence (full or low-day) was finished (ms). */
  doneAt?: number | null;
  /** Bonuses already paid. */
  anchor?: boolean;
  combo?: boolean;
  xp: number;
}

/** The quick end-of-day ratings. Kept as a record; never scored. */
export interface DailyRecord {
  sleepHours?: number | null;
  sleepQuality?: number | null;
  mood?: number | null;
  energy?: number | null;
  irritability?: number | null;
  focus?: number | null;
  note?: string;
}

/** One day's Evening Debrief progress. */
export interface DebriefRun {
  /** Step id -> completion time (ms). */
  steps: Record<string, number>;
  /** Steps passed over. They earn nothing and cost nothing. */
  skipped?: string[];
  doneAt?: number | null;
  xp: number;
  /** Things done today that weren't logged anywhere else. */
  extra?: string[];
  feeling?: string;
  cause?: string;
  /** "Is anything still open?" */
  open?: string;
  prep?: Record<string, boolean>;
}

/** The daily rhythm for one calendar day. `id` is the date, so each day has one record. */
export interface RhythmDay {
  id: string;
  date: string;
  plan?: DayPlan;
  morning: MorningRun;
  debrief?: DebriefRun;
  record?: DailyRecord;
}

/** A habit idea parked until the next slot opens. */
export interface LaterHabit {
  id: string;
  at: number;
  quest: Quest;
}

/** The build cap: when a recurring habit was last added, and the parked ideas. */
export interface Habits {
  lastAddAt: number;
  later: LaterHabit[];
}

export type EarlyBreak = "shorten" | "minimum";

/** Focus Sessions settings, kept in the log so they sync. */
export interface FocusPrefs {
  /** Planned work minutes per slot. */
  workMin: number;
  /** Early finish: shorten the break in proportion, or keep the planned break as a minimum. */
  earlyBreak: EarlyBreak;
  /** Labels from the last session, offered again next time. */
  labels: string[];
}

/** One finished work slot, with its break. Saved forever; history is built from these. */
export interface FocusSlot {
  id: string;
  /** The session (FocusRun.id) this slot belongs to. */
  run: string;
  /** 0-based position in the session. */
  idx: number;
  /** Local date (YYYY-MM-DD) the slot finished. */
  date: string;
  label: string;
  plannedMs: number;
  actualMs: number;
  /** Time worked past the planned block. */
  overtimeMs: number;
  /** The break the rule gave for this much work. */
  breakPlannedMs: number;
  /** Break actually taken (0 if skipped straight away). */
  breakTakenMs: number;
  breakSkipped: boolean;
  startedAt: number;
  endedAt: number;
  xp: number;
  u?: number;
}

/** The session in progress, or just finished and waiting on its summary. Timing is all timestamps. */
export interface FocusRun {
  id: string;
  startedAt: number;
  /** Planned work per slot (ms), fixed when the session starts. */
  workMs: number;
  earlyBreak: EarlyBreak;
  labels: string[];
  /** Slot in progress (0-based). */
  slot: number;
  stage: "work" | "break" | "summary";
  /** When the current stage began. Pauses never move this: they add to pausedMs instead. */
  stageStart: number;
  /** Set while paused. */
  pausedAt?: number;
  /** Paused time inside the current stage. */
  pausedMs: number;
  /** Planned length of the current break (0 outside a break). */
  breakMs: number;
  /** Saved slot record per slot, or null until it finishes. */
  slotIds: (string | null)[];
  /** Alerts already played, e.g. "w0" (work 1 ended), "b0" (break 1 ended). */
  alerted: string[];
  endedAt?: number;
  /** Bonus XP paid for finishing every slot. */
  bonusXp: number;
}

/** How the player rated their own attempt at a Curiosity puzzle, after seeing the answer. */
export type PuzzleScore = "both" | "answer" | "method" | "neither";

/** One finished Curiosity puzzle: what the player reasoned, and how they scored it. Saved forever. */
export interface CuriosityAttempt {
  id: string;
  /** Puzzle id from the bank (src/lib/leveling/puzzles.ts). */
  puzzle: string;
  topic: string;
  /** Difficulty rung, 1 to 3. */
  level: number;
  date: string;
  created: number;
  /** The player's own reasoning, written before the answer was shown. */
  reasoning: string;
  score: PuzzleScore;
  xp: number;
  u?: number;
}

/** The Curiosity Block in progress: lesson, then puzzle, then reveal, then the scored result. */
export interface CuriosityRun {
  puzzle: string;
  stage: "lesson" | "puzzle" | "reveal" | "done";
  /** Reasoning typed so far. Locked once the answer is revealed. */
  text: string;
  startedAt: number;
  /** The saved attempt, once scored. */
  attempt?: string;
}

/** How a skill's result is measured. "time" is lower-is-better and entered as m:ss; "level" is a named grade from the skill's standard. */
export type MetricKind = "time" | "higher" | "lower" | "level";

/** One rung of a competitive standard, e.g. "Sub-20" at 20 s, or "FIDE Master" at 2300. */
export interface Tier {
  name: string;
  value: number;
}

/** The recognised scale a skill is measured against (WCA, Chess SA rating, UNISA grades, CEFR…). */
export interface Standard {
  name: string;
  /** Short note on what the scale is and who runs it. */
  note: string;
  /** Easiest first. */
  tiers: Tier[];
}

export interface SkillMetric {
  /** What the number is, e.g. "Best solve", "Rating", "Puzzle score". */
  name: string;
  kind: MetricKind;
  /** Shown after numbers, e.g. "elo", "wpm". Unused for time. */
  unit: string;
}

/** A skill the player is levelling up, e.g. Rubik's cube or chess. */
export interface Pursuit {
  id: string;
  name: string;
  /** One emoji or a short mark shown on the card. */
  icon: string;
  /** Category that gets this skill's XP. */
  cat: CatId;
  created: number;
  /** The result to track, if any. Practice time is always tracked. */
  metric: SkillMetric | null;
  /** Practice target per week, in minutes. */
  weeklyMins: number | null;
  /** The result being worked towards, in the metric's terms (seconds for time). */
  goal: number | null;
  note: string;
  /** The competitive standard the result is ranked against. */
  standard?: Standard | null;
  /** Speedcubing mode: the timer shows scrambles and WCA inspection. */
  cube?: boolean;
  /** WCA event id for speedcubing skills: "333", "444", "777", "pyram"… */
  event?: string;
  /** Log individual games with reviews (chess and other rated games). */
  games?: boolean;
  u?: number;
}

/** One practice session on a skill. */
export interface PracticeLog {
  id: string;
  /** Pursuit id. */
  skill: string;
  date: string;
  created: number;
  mins: number;
  /** The result this session, in the metric's terms (seconds for time). */
  value: number | null;
  note: string;
  /** This result beat every earlier one. */
  pb: boolean;
  xp: number;
  /** Timer sessions: every solve in seconds, null for a DNF. */
  solves?: (number | null)[];
  /** Best WCA average of 5 in this session. */
  ao5?: number | null;
  u?: number;
}

export type GameResult = "win" | "draw" | "loss";
export type TimeControl = "classical" | "rapid" | "blitz" | "bullet" | "daily";

/** One game played on a games skill (chess), with its review. */
export interface ChessGame {
  id: string;
  /** Pursuit id. */
  skill: string;
  date: string;
  created: number;
  result: GameResult;
  colour: "white" | "black" | null;
  opponent: string;
  oppRating: number | null;
  /** Your rating after this game, if you know it. Feeds the rating chart and the standard. */
  myRating: number | null;
  control: TimeControl;
  rated: boolean;
  opening: string;
  /** Accuracy % from a chess.com or Lichess review. */
  accuracy: number | null;
  blunders: number | null;
  mistakes: number | null;
  inaccuracies: number | null;
  /** The moment the game turned. */
  keyMoment: string;
  /** What to take into the next game. */
  lesson: string;
  /** Your own 1-5 rating of how well you played. */
  selfRating: number | null;
  link: string;
  xp: number;
  u?: number;
}

export interface Data {
  quests: Quest[];
  pursuits: Pursuit[];
  practice: PracticeLog[];
  games: ChessGame[];
  rhythm: RhythmDay[];
  journal: JournalEntry[];
  focusSlots: FocusSlot[];
  focusRun: FocusRun | null;
  focusPrefs: FocusPrefs;
  curiosity: CuriosityAttempt[];
  curiosityRun: CuriosityRun | null;
  workouts: Workout[];
  social: Social[];
  money: Money[];
  meals: Meal[];
  days: Day[];
  stats: Stats;
  coach: CoachState;
  sheet: Sheet;
  release: Release;
  habits: Habits;
  /** What this player tracks and how it's labelled. */
  prefs: Prefs;
  /** Deleted record id -> deletion time (ms), so a deletion survives a sync merge. */
  tomb: Record<string, number>;
  /** Last local save (ms). Decides which copy's stats and sheet win in a merge. */
  savedAt: number;
}

/** What one XP change does. Applied by `applyAward`. */
export interface AwardSpec {
  delta: number;
  title: string;
  cat: string;
  /** Secondary shares of the same award, paid to other categories on top of `delta`. */
  also?: { cat: string; delta: number }[];
  events?: string[];
  mut?: (st: Stats, events: string[]) => void;
  quiet?: boolean;
  noEvents?: boolean;
}
