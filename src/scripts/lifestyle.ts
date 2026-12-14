// Yogi Lifestyle page (HELPER-owned): breathwork tabs (ARIA tabs, arrow keys) and the box-breathing orb.
const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
function select(i: number, focus = false) {
  tabs.forEach((t, j) => {
    const on = i === j, panel = document.getElementById(t.getAttribute("aria-controls")!)!;
    t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; t.classList.toggle("on", on);
    panel.hidden = !on; panel.classList.toggle("on", on);
  });
  if (focus) tabs[i].focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(i));
  t.addEventListener("keydown", (e) => {
    const k = e.key, n = tabs.length;
    const j = k === "ArrowRight" ? (i + 1) % n : k === "ArrowLeft" ? (i - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
    if (j >= 0) { e.preventDefault(); select(j, true); }
  });
});

// The orb: 4 rounds of box breathing, 4 s per phase. Respects reduced motion (CSS turns the scaling off).
const orb = document.getElementById("orb"), btn = document.getElementById("bbtn") as HTMLButtonElement | null;
if (orb && btn) {
  const L = JSON.parse(btn.dataset.orb || "{}");
  const phases: [string, boolean][] = [[L.in, true], [L.hold, true], [L.out, false], [L.hold, false]];
  let timer: number | null = null;
  const stop = (label: string, text: string) => { if (timer) clearTimeout(timer); timer = null; orb.textContent = text; orb.classList.remove("big"); btn.textContent = label; };
  btn.addEventListener("click", () => {
    if (timer) return stop(L.start, L.ready);
    btn.textContent = L.stop;
    let i = 0;
    const go = () => {
      const [t, big] = phases[i % 4]; orb.textContent = t; orb.classList.toggle("big", big); i++;
      timer = window.setTimeout(i >= 16 ? () => stop(L.again, L.wellDone) : go, 4000);
    };
    go();
  });
}
