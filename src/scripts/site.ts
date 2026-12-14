// Site-wide behaviour (HELPER-owned): phone menu, header style on scroll, fade-in, pop-ups (focus trap, Esc,
// scroll lock, focus restore), the medical-disclaimer gate and the click-to-play YouTube facade.
// Everything works without this script except the pop-ups; content is visible without JS.

export const store = {
  get<T>(k: string, d: T): T { try { const v = JSON.parse(localStorage.getItem(k) ?? "null"); return v ?? d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: not saved */ } },
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);

// ---------- header + phone menu
const nav = $("#nav"), menuEl = $("#menu"), burger = $("#burger");
function onScroll() { const s = window.scrollY > 40; nav?.classList.toggle("solid", s); nav?.classList.toggle("over", !s); }
addEventListener("scroll", onScroll, { passive: true }); onScroll();

function lockScroll() { document.body.style.overflow = menuEl?.classList.contains("open") || document.querySelector(".modal.on") ? "hidden" : ""; }
export function menu(open: boolean) {
  if (!menuEl || !burger) return;
  const was = menuEl.classList.contains("open");
  menuEl.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open ? "true" : "false");
  lockScroll();
  if (open && !was) menuEl.querySelector<HTMLElement>(".close")?.focus();
  if (!open && was) burger.focus();
}
burger?.addEventListener("click", () => menu(true));
menuEl?.querySelector(".close")?.addEventListener("click", () => menu(false));

// ---------- fade-in on scroll
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));
} else reveals.forEach((el) => el.classList.add("in"));

// ---------- pop-ups
let opener: HTMLElement | null = null;
const closers: Record<string, () => void> = {};
export function openModal(id: string, focus: string, onClose?: () => void) {
  const m = document.getElementById(id); if (!m) return;
  if (!document.querySelector(".modal.on")) opener = document.activeElement as HTMLElement | null;
  if (onClose) closers[id] = onClose;
  m.classList.add("on"); lockScroll();
  setTimeout(() => m.querySelector<HTMLElement>(focus)?.focus(), 30);
}
export function closeModal(id: string, restore: HTMLElement | null = null) {
  const m = document.getElementById(id); if (!m || !m.classList.contains("on")) return;
  m.classList.remove("on");
  const cb = closers[id]; delete closers[id]; cb?.();
  if (!document.querySelector(".modal.on")) {
    lockScroll();
    const vis = (el: HTMLElement | null) => !!el && document.contains(el) && el.offsetParent !== null;
    const back = vis(restore) ? restore : vis(opener) ? opener : document.getElementById("main");
    back?.focus();
    opener = null;
  }
}
document.querySelectorAll<HTMLElement>(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModal(m.id); }));
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const m = [...document.querySelectorAll<HTMLElement>(".modal.on")].pop();
    if (m) closeModal(m.id); else menu(false);
    return;
  }
  if (e.key !== "Tab") return;
  const box = document.querySelector<HTMLElement>(".modal.on") ?? (menuEl?.classList.contains("open") ? menuEl : null);
  if (!box) return;
  const f = [...box.querySelectorAll<HTMLElement>("button:not([disabled]),a[href],input,select,textarea,iframe")].filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const a = f[0], z = f[f.length - 1], cur = document.activeElement;
  if (!box.contains(cur)) { e.preventDefault(); a.focus(); }
  else if (e.shiftKey && cur === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && cur === z) { e.preventDefault(); a.focus(); }
});

// ---------- medical-disclaimer gate (once per device)
const dok = $<HTMLInputElement>("#dok");
let pending: (() => void) | null = null;
export const accepted = () => store.get("eyj_disclaimer", false) === true;
export function gate(fn: () => void) {
  if (accepted()) return fn();
  pending = fn;
  if (dok) { dok.checked = false; dok.parentElement?.classList.remove("agree-err"); }
  openModal("dm", "#dok", () => { pending = null; });
}
$("#dm-ok")?.addEventListener("click", () => {
  if (!dok?.checked) { dok?.focus(); dok?.parentElement?.classList.add("agree-err"); return; }
  store.set("eyj_disclaimer", true);
  const fn = pending; pending = null;
  // close without restoring focus: fn() opens a video or leaves the page
  const m = $("#dm"); m?.classList.remove("on"); delete closers.dm; lockScroll();
  fn?.();
  if (!document.querySelector(".modal.on")) { lockScroll(); opener = null; }
});
$("#dm-cancel")?.addEventListener("click", () => closeModal("dm"));
dok?.addEventListener("change", () => dok.parentElement?.classList.remove("agree-err"));
// the disclaimer link inside the gate navigates away: just let it
// Links into the video library marked data-gate: disclaimer first (without JS they simply open the library).
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[data-gate]");
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || accepted()) return;
  e.preventDefault();
  gate(() => { location.href = a.href; });
});

// ---------- YouTube facade (home intro): a real link until pressed, then a youtube-nocookie player in place
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>("a.vid[data-yt]");
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const id = a.dataset.yt!;
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
  const f = document.createElement("iframe");
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  f.title = a.dataset.title || "Video";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
  const d = document.createElement("div"); d.className = "vid playing " + (a.dataset.class || ""); d.appendChild(f);
  a.replaceWith(d); f.focus();
});
