// Video library (HELPER-owned): filters, progress (saved on this device), "Continue" button, and the player pop-up
// with the 4 settings. Data comes from the page (#vdata), built from src/content/videos.json + pages/library.json.
import { store, gate, openModal, closeModal } from "./site";

type Env = "beach" | "meadow" | "waterfall" | "kaleidoscope";
type D = { day: number; title: string; ch: number; type: string; level: string; min: number | null; intent: string; yt: Record<Env, string | null> };
const data = JSON.parse(document.getElementById("vdata")!.textContent!);
const DAYS: D[] = data.days, CH: string[] = data.chapters, T = data.t;
const ENVS: Env[] = data.envs.map((e: { env: Env }) => e.env);
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const has = (d: D) => ENVS.some((e) => d.yt[e]);
const chName = (n: number) => `Chapter ${n}: ${CH[n - 1]}`;
const AVAIL = DAYS.filter(has).length;

let done = new Set<number>(store.get<number[]>("eyj_done", []).filter((n) => typeof n === "number"));
let env: Env = ENVS.includes(store.get<Env>("eyj_env", "beach")) ? store.get<Env>("eyj_env", "beach") : "beach";
let cur = 0;
const cards = new Map<number, HTMLElement>();
document.querySelectorAll<HTMLElement>(".vcard[data-day]").forEach((c) => cards.set(Number(c.dataset.day), c));

// ---------- filters + progress
const q = $<HTMLInputElement>("#q"), fch = $<HTMLSelectElement>("#fch"), fty = $<HTMLSelectElement>("#fty"),
  flv = $<HTMLSelectElement>("#flv"), fst = $<HTMLSelectElement>("#fst");
function render() {
  const s = q.value.trim().toLowerCase(), ch = fch.value, ty = fty.value, lv = flv.value, st = fst.value;
  let n = 0;
  for (const d of DAYS) {
    const ok = (!ch || d.ch === Number(ch)) && (!ty || d.type === ty) && (!lv || d.level === lv) &&
      (!st || (st === "done") === done.has(d.day)) && (!s || `${d.title} ${d.intent} ${chName(d.ch)}`.toLowerCase().includes(s));
    const c = cards.get(d.day); if (!c) continue;
    c.hidden = !ok; if (ok) n++;
    c.querySelector<HTMLElement>(".done")!.hidden = !done.has(d.day);
  }
  $("#count").textContent = fill(T.filters.count, { n, total: DAYS.length });
  $("#empty").hidden = n > 0;
  const k = DAYS.filter((d) => has(d) && done.has(d.day)).length, pct = AVAIL ? Math.round((k / AVAIL) * 100) : 0;
  const ring = $("#ring"); ring.textContent = pct + "%"; ring.style.background = `conic-gradient(var(--aqua) ${pct}%, var(--mist) 0)`;
  $("#donecount").textContent = fill(T.progress.of, { n: k, total: AVAIL });
  const nx = DAYS.find((d) => has(d) && !done.has(d.day));
  $("#nextbtn").textContent = nx ? fill(T.progress.continue, { day: nx.day }) : T.progress.allDone;
}
[q, fch, fty, flv, fst].forEach((el) => el.addEventListener("input", render));
$("#clearf").addEventListener("click", () => { q.value = fch.value = fty.value = flv.value = fst.value = ""; render(); q.focus(); });

// ---------- player pop-up
const player = $("#player"), mdone = $<HTMLInputElement>("#mdone");
function show() {
  const d = DAYS[cur];
  if (!d.yt[env]) env = ENVS.find((e) => d.yt[e]) ?? env;
  const id = d.yt[env];
  player.textContent = "";
  if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
    f.title = d.title; f.allow = "encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    player.appendChild(f);
  } else {
    const box = document.createElement("div"); box.className = "none";
    const inner = document.createElement("div");
    const h = document.createElement("div"); h.style.cssText = "font-family:var(--serif);font-size:30px"; h.textContent = T.modal.soonHeading;
    const p = document.createElement("p"); p.textContent = T.modal.soonText;
    inner.append(h, p); box.appendChild(inner); player.appendChild(box);
  }
  $("#mday").textContent = fill(T.modal.dayOf, { day: d.day, chapter: chName(d.ch) });
  $("#mtitle").textContent = d.title;
  $("#mhead").textContent = fill(T.card.day, { day: d.day }) + ": " + d.title;
  $("#mmeta").textContent = `${d.type} · ${d.level}` + (id && d.min ? ` · ${d.min} ${T.card.min}` : "") + (d.intent ? ` · ${T.modal.intention}: ${d.intent}` : "");
  document.querySelectorAll<HTMLButtonElement>("#envs button").forEach((b) => {
    const e = b.dataset.env as Env, ok = !!d.yt[e], on = ok && e === env;
    b.disabled = !ok; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  mdone.checked = done.has(d.day);
}
function open(day: number) {
  gate(() => {
    cur = DAYS.findIndex((d) => d.day === day); if (cur < 0) return;
    show();
    openModal("vm", "#vm .x", () => { player.textContent = ""; render(); });
  });
}
document.querySelectorAll<HTMLButtonElement>("#envs button").forEach((b) => b.addEventListener("click", () => { env = b.dataset.env as Env; store.set("eyj_env", env); show(); }));
function step(dir: number) { let i = cur + dir; while (i >= 0 && i < DAYS.length && !has(DAYS[i])) i += dir; if (i >= 0 && i < DAYS.length) { cur = i; show(); } }
$("#mprev").addEventListener("click", () => step(-1));
$("#mnext").addEventListener("click", () => step(1));
$("#vm .x").addEventListener("click", () => closeModal("vm", cards.get(DAYS[cur].day) ?? null));
mdone.addEventListener("change", () => { const d = DAYS[cur].day; mdone.checked ? done.add(d) : done.delete(d); store.set("eyj_done", [...done]); });

// cards: open the pop-up instead of following the YouTube link (a modified click still opens YouTube in a new tab)
$("#vgrid").addEventListener("click", (e) => {
  const c = (e.target as Element).closest<HTMLElement>(".vcard[data-day]");
  if (!c || (e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey || (e as MouseEvent).shiftKey || (e as MouseEvent).button !== 0) return;
  e.preventDefault(); open(Number(c.dataset.day));
});
$("#nextbtn").addEventListener("click", () => { const nx = DAYS.find((d) => has(d) && !done.has(d.day)); if (nx) open(nx.day); });

// another tab marked a day done: refresh
addEventListener("storage", (e) => { if (e.key === "eyj_done") { done = new Set(store.get<number[]>("eyj_done", [])); render(); } });
// a link like /challenge-videos#day-12 opens that day
function fromHash() { const m = /^#day-(\d{1,2})$/.exec(location.hash); if (m && cards.has(Number(m[1]))) open(Number(m[1])); }
addEventListener("hashchange", fromHash);
render();
fromHash();
