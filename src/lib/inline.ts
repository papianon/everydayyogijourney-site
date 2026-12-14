// renderInline: the ONLY way to turn a "rich" content string into HTML (HELPER-owned).
// Input has already passed the schema (src/content.config.ts): no < or >, link targets allow-listed.
// It escapes everything, then converts exactly these tokens:
//   [label](href) -> <a href="...">label</a>   (external targets get target="_blank" rel="noopener")
//   **text**      -> <strong>text</strong>
//   *text*        -> <em>text</em>
//   {text}        -> <em class="hl">text</em>
//   line break    -> <br>
export type Links = Record<string, string>;

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Resolve a content href: "link:<key>" -> site.links[key]; others unchanged. Throws on an unknown key (fails the build). */
export function resolveHref(href: string, links: Links): string {
  if (!href.startsWith("link:")) return href;
  const url = links[href.slice(5)];
  if (!url) throw new Error(`unknown link key: ${href}`);
  return url;
}

/** Attributes for an <a>: external https links open in a new tab. */
export function linkAttrs(href: string, links: Links): { href: string; target?: string; rel?: string } {
  const r = resolveHref(href, links);
  return /^https:\/\//.test(r) ? { href: r, target: "_blank", rel: "noopener" } : { href: r };
}

function marks(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\{([^{}]+)\}/g, '<em class="hl">$1</em>')
    .replace(/\n/g, "<br>");
}

export function renderInline(src: string, links: Links): string {
  const out: string[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    out.push(marks(esc(src.slice(last, m.index))));
    const a = linkAttrs(m[2], links);
    const extra = a.target ? ` target="${a.target}" rel="${a.rel}"` : "";
    out.push(`<a href="${esc(a.href)}"${extra}>${marks(esc(m[1]))}</a>`);
    last = m.index! + m[0].length;
  }
  out.push(marks(esc(src.slice(last))));
  return out.join("");
}

/** Plain text of a rich string (for <title>-like uses and aria labels). */
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*?|[{}]/g, "").replace(/\n/g, " ");
