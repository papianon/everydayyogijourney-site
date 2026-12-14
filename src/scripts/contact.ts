// Contact form (HELPER-owned): checks the required fields, then POSTs JSON to the board's CONTACT INTAKE webhook.
// Sent as text/plain so the browser makes a "simple" request (no CORS preflight). "website" is a honeypot; t = ms on the page.
// "Sent" is shown ONLY on a 2xx answer with {"ok": true}; otherwise the server's error text (or ours).
// ?i=<interest id> (e.g. /contact?i=retreats) pre-ticks that interest.
const T0 = Date.now(), EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const f = document.getElementById("cform") as HTMLFormElement | null;
if (f) {
  const ok = document.getElementById("ok")!, err = document.getElementById("err")!;
  const btn = f.querySelector<HTMLButtonElement>('button[type="submit"]')!, label = btn.textContent;
  const pre = new URLSearchParams(location.search).get("i");
  if (pre) f.querySelectorAll<HTMLInputElement>('input[name="interested_in"]').forEach((i) => { if (i.dataset.id === pre) i.checked = true; });
  const show = (el: HTMLElement | null, msg?: string) => {
    ok.classList.remove("show"); err.classList.remove("show");
    if (!el) return;
    if (msg) el.textContent = msg;
    el.classList.add("show");
  };
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (f.dataset.busy) return;
    let miss: HTMLInputElement | null = null;
    f.querySelectorAll<HTMLInputElement>("[required]").forEach((i) => {
      const v = i.value.trim(), bad = !v || (i.type === "email" && !EMAIL.test(v));
      i.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !miss) miss = i;
    });
    if (miss) { show(err, f.dataset.invalid); (miss as HTMLInputElement).focus(); return; }
    const val = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | null)?.value.trim() ?? "";
    const body = {
      form: "contact", page: location.pathname,
      fields: {
        full_name: val("full_name"), email: val("email"), phone: val("phone"),
        interested_in: [...f.querySelectorAll<HTMLInputElement>('input[name="interested_in"]:checked')].map((i) => i.value),
        message: val("message"),
      },
      hp: val("website"), t: Date.now() - T0,
    };
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 15000);
    f.dataset.busy = "1"; btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = f.dataset.sending || label;
    show(null);
    fetch(f.dataset.endpoint!, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body), signal: ac.signal })
      .then(async (res) => {
        const j = await res.json().catch(() => null);
        if (res.ok && j && j.ok === true) { f.reset(); show(ok); ok.focus(); return; }
        show(err, (j && typeof j.error === "string" && j.error.trim()) || f.dataset.error);
      }, () => show(err, f.dataset.error))
      .finally(() => { clearTimeout(tm); delete f.dataset.busy; btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = label; });
  });
}
