/* Curiosity Block: a short lesson, then a puzzle with a known answer. You write your reasoning first,
   then the answer is revealed, then you score yourself. Every finished puzzle adds to the map. */
import { CURIOSITY } from "../lib/leveling/config";
import { canLockIn, links, makeAttempt, paysToday, pickPuzzle, relatedDone, SCORE_LABEL, SCORES, stats, topicNodes, xpFor } from "../lib/leveling/curiosity";
import { PUZZLE_BY, PUZZLES, TOPICS, type Puzzle } from "../lib/leveling/puzzles";
import { parseD } from "../lib/leveling/dates";
import type { CuriosityRun, PuzzleScore } from "../lib/leveling/types";
import { $, ICON, esc } from "./dom";
import { toast } from "./fx";
import { confetti, floatXp } from "./motion";
import { S, after, award, newId, put, render, save, setTab } from "./state";

const HASH = "#today/curiosity";
const RUNG = ["", "Warm-up", "Stretch", "Hard"];

let view: "main" | "map" = "main";
let hintOpen = false;

const run = (): CuriosityRun | null => S.data.curiosityRun;
const isOpen = () => !$("curiosity").hidden;
const puzzleOf = (r: CuriosityRun): Puzzle | null => PUZZLE_BY[r.puzzle] ?? null;
const paras = (s: string) => s.split("\n\n").map((p) => `<p>${esc(p)}</p>`).join("");
const setText = (id: string, t: string) => {
  const el = document.getElementById(id);
  if (el && el.textContent !== t) el.textContent = t;
};

/* ---------- the card on Missions ---------- */

let sig = "";

/** The screen is rebuilt only when what it shows changes, so a re-render never steals the cursor mid-sentence. */
function signature(): string {
  const r = run();
  return [view, r?.puzzle, r?.stage, r?.attempt, hintOpen, S.data.curiosity.length].join("|");
}

export function renderCuriosity(): void {
  renderCard();
  if (!isOpen()) return;
  const s = signature();
  if (s !== sig) {
    sig = s;
    build();
  }
}

function renderCard(): void {
  const r = run();
  const st = stats(S.data.curiosity);
  let sub = `A short lesson, then a puzzle · ${RUNG[st.level]}`;
  let key = st.today ? `${Math.min(st.today, CURIOSITY.dailyPaid)}/${CURIOSITY.dailyPaid} today` : "";
  if (r && r.stage !== "done") {
    const p = puzzleOf(r);
    sub = p ? `In progress · ${p.title}` : sub;
    key = "";
  }
  setText("cu-card-t", "Curiosity Block");
  setText("cu-card-s", sub);
  setText("cu-card-k", key);
  $("cu-card").classList.toggle("is-live", !!r && r.stage !== "done");
}

/* ---------- actions ---------- */

function begin(exclude?: string): void {
  const bank = exclude ? PUZZLES.filter((p) => p.id !== exclude) : PUZZLES;
  const p = pickPuzzle(S.data.curiosity, Math.random, bank);
  if (!p) return;
  S.data.curiosityRun = { puzzle: p.id, stage: "lesson", text: "", startedAt: Date.now() };
  hintOpen = false;
  view = "main";
  save();
  navigator.vibrate?.(12);
}

function finish(score: PuzzleScore): void {
  const r = run();
  const p = r && puzzleOf(r);
  if (!r || !p || r.stage !== "reveal") return;
  const paid = paysToday(S.data.curiosity);
  const x = xpFor(score, p.level, paid);
  const a = makeAttempt(newId(), p, r.text, score, x.total);
  put("curiosity", a);
  S.data.curiosityRun = { ...r, stage: "done", attempt: a.id };
  save();
  if (x.total) {
    award({ delta: x.total, title: `Curiosity: ${p.title}`, cat: CURIOSITY.cat, quiet: true });
    floatXp(x.total);
    toast(`+${x.total} XP · ${p.title}`, "xp");
    if (score === "both") confetti({ count: 36, spread: 1.1 });
    after();
  }
}

function act(name: string): void {
  const r = run();
  switch (name) {
    case "start":
      begin();
      break;
    case "to-puzzle":
      if (r?.stage === "lesson") { S.data.curiosityRun = { ...r, stage: "puzzle" }; save(); }
      break;
    case "hint":
      hintOpen = true;
      break;
    case "lock":
      if (r?.stage === "puzzle" && canLockIn(r.text)) {
        S.data.curiosityRun = { ...r, stage: "reveal" };
        save();
      }
      break;
    case "swap":
      if (r && r.stage !== "reveal" && r.stage !== "done") begin(r.puzzle);
      break;
    case "drop":
      if (r && r.stage !== "done") { S.data.curiosityRun = null; save(); }
      break;
    case "again":
      begin(r?.puzzle);
      break;
    case "done":
      S.data.curiosityRun = null;
      save();
      closeCuriosity();
      return;
    case "map":
      view = view === "map" ? "main" : "map";
      break;
    case "back":
      view = "main";
      break;
    case "close":
      closeCuriosity();
      return;
    default:
      if (name.startsWith("score:")) {
        const s = name.slice(6) as PuzzleScore;
        if (SCORES.includes(s)) finish(s);
      }
  }
  sig = "";
  render();
  if (name !== "hint") $("curiosity").scrollTo({ top: 0 });
}

/* ---------- the overlay ---------- */

const pips = (stage: CuriosityRun["stage"] | null): string => {
  const at = stage === "lesson" ? 0 : stage === "puzzle" ? 1 : stage === "reveal" ? 2 : stage === "done" ? 3 : -1;
  return [0, 1, 2].map((i) => `<i class="${i < at ? "on" : i === at ? "cur" : ""}"></i>`).join("");
};

function build(): void {
  const r = run();
  const p = r && puzzleOf(r);
  $("cu-map").innerHTML = view === "map" ? "Back" : `${ICON.chart}Map`;
  $("cu-map").dataset.cu = view === "map" ? "back" : "map";
  let html: string;
  if (view === "map") {
    $("cu-kicker").textContent = "Curiosity map";
    $("cu-pips").innerHTML = "";
    html = mapHtml();
  } else if (!r || !p) {
    $("cu-kicker").textContent = "Curiosity Block";
    $("cu-pips").innerHTML = "";
    html = startHtml();
  } else {
    $("cu-kicker").textContent = r.stage === "done" ? "Curiosity Block · done" : `${TOPICS[p.topic]} · ${RUNG[p.level]}`;
    $("cu-pips").innerHTML = pips(r.stage);
    html = r.stage === "lesson" ? lessonHtml(p) : r.stage === "puzzle" ? puzzleHtml(r, p) : r.stage === "reveal" ? revealHtml(r, p) : doneHtml(r, p);
  }
  $("cu-body").innerHTML = html;
  paintTyping();
}

/* ----- start ----- */

function startHtml(): string {
  const st = stats(S.data.curiosity);
  const left = Math.max(0, CURIOSITY.dailyPaid - st.today);
  return `<div class="fs-setup">
    <h2 class="fs-t">Curiosity<br>Block</h2>
    <p class="fs-note">A short lesson, then a puzzle with a known answer. You reason it out first. Only then do you see the answer.</p>
    <div class="fs-opts">
      <div class="cu-row"><span class="eyebrow">Today</span><b>${left ? `${left} puzzle${left === 1 ? "" : "s"} still pay XP` : "XP is used up. Puzzles still go on your map"}</b></div>
      <div class="cu-row"><span class="eyebrow">Next rung</span><b>${RUNG[st.level]}</b></div>
      <div class="cu-row"><span class="eyebrow">Puzzles done</span><b>${st.total}${st.week ? ` · ${st.week} this week` : ""}</b></div>
    </div>
    <p class="hint">A wrong attempt still earns XP. The thinking is what's being trained, not the answer.</p>
    <div class="fs-acts"><button class="btn primary fs-go" type="button" data-cu="start">${ICON.spark}Begin</button></div>
  </div>`;
}

/* ----- lesson ----- */

function lessonHtml(p: Puzzle): string {
  return `<div class="cu-lesson">
    <span class="eyebrow">Part one · the lesson</span>
    <h2 class="cu-hook">${esc(p.lesson.hook)}</h2>
    <p class="cu-core">${esc(p.lesson.core)}</p>
    <p class="cu-remember"><span class="eyebrow">Hold on to this</span>${esc(p.lesson.remember)}</p>
    <div class="fs-acts">
      <button class="btn primary fs-go" type="button" data-cu="to-puzzle">${ICON.play}On to the puzzle</button>
      <button class="linkbtn" type="button" data-cu="swap">Different topic</button>
    </div>
  </div>`;
}

/* ----- puzzle ----- */

function puzzleHtml(r: CuriosityRun, p: Puzzle): string {
  const ok = canLockIn(r.text);
  return `<div class="cu-puzzle">
    <span class="eyebrow">Part two · the puzzle</span>
    <h2 class="cu-title">${esc(p.title)}</h2>
    <p class="cu-prompt">${esc(p.prompt)}</p>
    ${p.hint ? (hintOpen ? `<p class="cu-hint"><span class="eyebrow">Hint</span>${esc(p.hint)}</p>` : `<button class="linkbtn cu-hintbtn" type="button" data-cu="hint">Show a hint</button>`) : ""}
    <div class="fld cu-field">
      <label for="cu-text">Your reasoning</label>
      <textarea class="in cu-text" id="cu-text" data-cu-text maxlength="${CURIOSITY.maxChars}" rows="8" placeholder="Think out loud, even if it's messy. Say what you'd try and why. The phone keyboard's microphone works here." autocomplete="off">${esc(r.text)}</textarea>
      <p class="hint" id="cu-count"></p>
    </div>
    <div class="fs-acts">
      <button class="btn primary fs-go" type="button" data-cu="lock" id="cu-lock"${ok ? "" : " disabled"}>${ICON.check}Lock in and show the answer</button>
      <button class="linkbtn" type="button" data-cu="swap">Try a different puzzle</button>
    </div>
  </div>`;
}

/** Repaint the counter and the lock button from the text, without rebuilding the screen mid-typing. */
function paintTyping(): void {
  const r = run();
  if (!r || r.stage !== "puzzle") return;
  const len = r.text.trim().length;
  const ok = canLockIn(r.text);
  setText("cu-count", ok ? "Ready when you are." : `${Math.max(0, CURIOSITY.minChars - len)} more characters to unlock the answer. A rough attempt is enough.`);
  const b = document.getElementById("cu-lock") as HTMLButtonElement | null;
  if (b) b.disabled = !ok;
}

/* ----- reveal ----- */

function revealHtml(r: CuriosityRun, p: Puzzle): string {
  const buttons = SCORES.map((s) => `<button class="cu-score" type="button" data-cu="score:${s}"><b>${SCORE_LABEL[s].title}</b><small>${SCORE_LABEL[s].sub}</small></button>`).join("");
  return `<div class="cu-reveal">
    <span class="eyebrow">The answer</span>
    <h2 class="cu-title">${esc(p.title)}</h2>
    <section class="cu-mine"><span class="eyebrow">What you wrote</span><p>${esc(r.text)}</p></section>
    <section class="cu-answer"><span class="cu-status">${p.status === "solved" ? "Solved" : "The settled view"}</span><b>${esc(p.answer)}</b></section>
    <section class="cu-why"><span class="eyebrow">Why</span>${paras(p.why)}</section>
    <section class="cu-scorebox"><span class="eyebrow">Be honest. How did you do?</span><div class="cu-scores">${buttons}</div>
      <p class="hint">Reasoning pays most. A wrong answer with a good method beats a lucky guess.</p></section>
  </div>`;
}

/* ----- done ----- */

function doneHtml(r: CuriosityRun, p: Puzzle): string {
  const a = S.data.curiosity.find((x) => x.id === r.attempt);
  const x = a ? xpFor(a.score, a.level, a.xp > 0) : { total: 0, parts: [] };
  const rel = relatedDone(p, S.data.curiosity.filter((o) => o.id !== r.attempt));
  const paid = a ? a.xp > 0 : false;
  const chips = x.total
    ? `<div class="fs-chips"><span class="fs-chip gold">+${x.total} XP</span>${x.parts.map((q) => `<span class="fs-chip">${q.label} +${q.xp}</span>`).join("")}</div>`
    : `<p class="hint">Today's XP is used up. This one still goes on your map.</p>`;
  return `<div class="fs-done">
    <span class="fs-check">${ICON.check}</span>
    <h2 class="fs-t">${a?.score === "neither" ? "Now you<br>know" : "Logged"}</h2>
    <p class="fs-note">${esc(p.title)} · ${a ? SCORE_LABEL[a.score].title.toLowerCase() : ""}</p>
    ${chips}
    <section class="fs-card2"><span class="eyebrow">Added to your map</span>
      <p class="cu-node"><b>${esc(TOPICS[p.topic])}</b> · ${p.tags.map(esc).join(", ")}</p>
      ${rel.length ? `<ul class="cu-rel">${rel.slice(0, 4).map((o) => `<li>Connects to <b>${esc(o.title)}</b> through ${esc(o.tag)}</li>`).join("")}</ul>` : `<p class="hint">Nothing to connect to yet. The lines appear as you do more.</p>`}
    </section>
    <div class="fs-acts">
      <button class="btn primary fs-go" type="button" data-cu="again">Another puzzle${paid || !a ? "" : " (no XP)"}</button>
      <button class="btn" type="button" data-cu="map">${ICON.chart}See the map</button>
      <button class="linkbtn" type="button" data-cu="done">Done</button>
    </div>
  </div>`;
}

/* ----- map ----- */

const when = (key: string) => (key ? parseD(key).toLocaleDateString("en-ZA", { day: "numeric", month: "short" }) : "");

function mapHtml(): string {
  const all = S.data.curiosity;
  if (!all.length) return `<div class="fs-hist"><h2 class="fs-t sm">Map</h2><p class="fs-note">Nothing here yet. Finish a puzzle and it becomes the first node.</p></div>`;
  const nodes = topicNodes(all);
  const lines = links(all);
  const recent = [...all].sort((a, b) => b.created - a.created).slice(0, 8);
  const st = stats(all);
  const nodeHtml = nodes
    .map((n) => `<div class="fs-bar"><span class="fs-bar-l">${esc(n.label)}</span><div class="fs-bar-t"><i style="width:${Math.round((n.tried / Math.max(1, n.total)) * 100)}%"></i></div><span class="fs-bar-v">${n.tried}/${n.total}<small>${n.right} right</small></span></div>`)
    .join("");
  const lineHtml = lines.length
    ? `<ul class="cu-rel">${lines.slice(0, 10).map((l) => `<li><b>${esc(l.tag)}</b> · ${l.puzzles.map(esc).join(" · ")}</li>`).join("")}</ul>`
    : `<p class="hint">Lines appear once two of your puzzles share an idea.</p>`;
  const recentHtml = recent
    .map((a) => {
      const p = PUZZLE_BY[a.puzzle];
      return `<li><span class="fs-sl-l">${esc(p?.title ?? a.puzzle)}</span><span class="fs-sl-v">${esc(SCORE_LABEL[a.score].title)}</span><small>${esc(when(a.date))} · ${esc(TOPICS[(a.topic as keyof typeof TOPICS)] ?? a.topic)} · ${RUNG[a.level]}${a.xp ? ` · +${a.xp} XP` : ""}</small></li>`;
    })
    .join("");
  return `<div class="fs-hist">
    <h2 class="fs-t sm">Map</h2>
    <div class="stats3 big">
      <div class="stat"><span class="sl">Puzzles</span><b>${st.total}</b></div>
      <div class="stat"><span class="sl">This week</span><b>${st.week}</b></div>
      <div class="stat"><span class="sl">Rung</span><b>${RUNG[st.level]}</b></div>
    </div>
    <section class="fs-card2"><span class="eyebrow">Topics</span>${nodeHtml}</section>
    <section class="fs-card2"><span class="eyebrow">How it connects</span>${lineHtml}</section>
    <section class="fs-card2"><span class="eyebrow">Recent</span><ul class="fs-sl">${recentHtml}</ul></section>
  </div>`;
}

/* ---------- open / close ---------- */

export function openCuriosity(): void {
  $("curiosity").hidden = false;
  document.body.classList.add("sheet-open");
  if (location.hash !== HASH) history.replaceState(null, "", HASH);
  view = "main";
  sig = signature();
  build();
  $("curiosity").scrollTo({ top: 0 });
  renderCard();
}

export function closeCuriosity(): void {
  if (!isOpen()) return;
  $("curiosity").hidden = true;
  document.body.classList.remove("sheet-open");
  setTab(S.tab);
  render();
}

export function initCuriosity(): void {
  const ov = $("curiosity");
  ov.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-cu]");
    if (b && !(b as HTMLButtonElement).disabled) act(b.dataset.cu!);
  });
  // Typing is kept in memory on every keystroke and saved when you stop, so a closed tab or a dead battery loses nothing.
  ov.addEventListener("input", (e) => {
    const t = e.target as HTMLElement;
    const r = run();
    if (!(t instanceof HTMLTextAreaElement) || t.dataset.cuText === undefined || !r || r.stage !== "puzzle") return;
    S.data.curiosityRun = { ...r, text: t.value };
    paintTyping();
  });
  ov.addEventListener("change", (e) => {
    if ((e.target as HTMLElement).dataset.cuText !== undefined) save();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) closeCuriosity();
  });
  window.addEventListener("pagehide", () => { if (isOpen() && run()?.stage === "puzzle") save(); });
}

