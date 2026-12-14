// Content collections for everydayyogijourney-site (HELPER-owned).
// Every editable word, link and video id lives in src/content/**.json and is checked here at build time.
// The website-edit agent may only change those JSON files; this file, components, pages, scripts and config are off-limits.
//
// Inline markup allowed inside "rich" strings (rendered by src/lib/inline.ts; everything else is escaped):
//   *text*          -> <em>text</em>
//   **text**        -> <strong>text</strong>
//   {text}          -> <em class="hl">text</em>   (the teal italic highlight in headings)
//   [label](href)   -> <a href>, href checked by isHref below
//   a line break (\n) -> <br>                        (headings only, to break a line)
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// ---------- shared rules
export const IMAGE_KEYS = ['hero', 'logo', 'derek', 'path_challenge', 'path_workouts', 'path_lifestyle', 'intro'] as const;
export const LINK_KEYS = ['amazon', 'email', 'instagram', 'facebook', 'tiktok'] as const;
// The 5 choices of the contact form. CONTACT INTAKE (the board's webhook) keeps only these exact labels.
export const INTERESTS = ['90-Day Challenge', 'Full Workouts', 'Yogi Lifestyle', 'Retreats', 'General question'] as const;
export const ENVS = ['beach', 'meadow', 'waterfall', 'kaleidoscope'] as const;
const PAGES = ['', '90-day-challenge', 'challenge-videos', 'yogi-lifestyle', 'full-workouts', 'retreat', 'store', 'contact', 'disclaimer', 'privacy', 'terms'];
const ALLOWED_HOSTS = [
  'www.amazon.com', 'amazon.com', 'alifebydesign.online', 'everydayyogijourney.com', 'www.youtube.com', 'youtube.com',
  'www.instagram.com', 'instagram.com', 'www.facebook.com', 'facebook.com', 'www.tiktok.com', 'tiktok.com',
];
export const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const NO_HTML = (s: string) => !/[<>]/.test(s);

// plain text: no HTML characters at all
const text = (max: number) => z.string().min(1).max(max).refine(NO_HTML, 'no < or > allowed');
// rich text: plain text + the inline markup above; every [label](href) target must pass isHref
const rich = (max: number) =>
  text(max).refine((s) => [...s.matchAll(/\]\(([^)\s]+)\)/g)].every((m) => isHref(m[1])), 'link target not allowed');

export function isHref(h: string): boolean {
  // internal page (optionally ?i=<interest id> for the contact page, or a #anchor)
  const m = /^\/([a-z0-9-]*)(?:\?i=([a-z-]+))?(?:#[a-z0-9-]+)?$/.exec(h);
  if (m) return PAGES.includes(m[1]) && (!m[2] || m[1] === 'contact');
  if (/^#[a-z0-9-]+$/.test(h)) return true; // in-page anchor
  if (h.startsWith('link:')) return (LINK_KEYS as readonly string[]).includes(h.slice(5)); // site.json links
  try {
    const u = new URL(h);
    return u.protocol === 'https:' && ALLOWED_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}
const href = z.string().refine(isHref, 'href must be an internal page, #anchor, link:<key> or an allow-listed https URL');
const https = z.string().refine((h) => h.startsWith('https://') && isHref(h), 'allow-listed https URL only');

// gate: true = the medical-disclaimer pop-up comes first (only for links into the video library)
const cta = z.object({ label: text(60), href, gate: z.boolean().optional() }).strict();
const image = z.object({ key: z.enum(IMAGE_KEYS), alt: z.string().max(160).refine(NO_HTML) }).strict(); // alt "" = decorative
const seo = z.object({ title: text(70), description: text(200) }).strict();
const hero = z.object({ eyebrow: text(60), heading: rich(120), lede: rich(300).optional() }).strict();
const band = z.object({ heading: text(80), text: text(200), cta }).strict();
const card = z.object({ heading: text(60), text: rich(300) }).strict();
const more = z.array(rich(700)).min(1).max(3); // "Read more" paragraphs
const stat = z.object({ value: text(12), label: text(60) }).strict();

const page = (name: string, schema: z.ZodTypeAny) =>
  defineCollection({ loader: glob({ pattern: `${name}.json`, base: './src/content/pages' }), schema });

// ---------- site-wide
const site = defineCollection({
  loader: glob({ pattern: 'site.json', base: './src/content' }),
  schema: z.object({
    name: text(40), tagline: text(80), menuOpen: text(30), menuClose: text(30), skip: text(40),
    nav: z.array(cta).min(3).max(9), navCta: cta,
    footer: z.object({
      columns: z.array(z.object({ heading: text(30), links: z.array(cta).max(8) }).strict()).min(1).max(3),
      copyright: text(80), note: text(60),
    }).strict(),
    links: z.object({
      amazon: https, email: z.string().regex(/^mailto:[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/), instagram: https, facebook: https, tiktok: https,
    }).strict(),
    email: z.string().regex(/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/),
    socials: z.array(z.object({ name: z.enum(['Instagram', 'Facebook', 'TikTok', 'YouTube']), short: text(3), link: z.enum(LINK_KEYS) }).strict()).max(4),
    // the medical-disclaimer pop-up shown before the first video
    gate: z.object({ heading: text(60), text: text(600), agree: rich(200), continue: text(40), cancel: text(30) }).strict(),
    notFound: z.object({ seo, heading: text(60), text: text(200), cta }).strict(),
  }).strict(),
});

// ---------- pages
const home = page('home', z.object({
  seo,
  hero: z.object({ eyebrow: text(60), heading: rich(120), lede: text(300), ctas: z.array(cta).min(1).max(2), stats: z.array(stat).max(4), image }).strict(),
  welcome: z.object({
    eyebrow: text(40), heading: rich(120), lede: rich(300), checks: z.array(rich(160)).max(6), cta,
    video: z.object({ id: z.string().regex(YT_ID), title: text(120), poster: z.enum(IMAGE_KEYS) }).strict(),
  }).strict(),
  paths: z.object({
    eyebrow: text(40), heading: text(80),
    items: z.array(z.object({ heading: text(40), text: text(200), go: text(40), href, gate: z.boolean().optional(), image }).strict()).min(1).max(3),
  }).strict(),
  guide: z.object({ eyebrow: text(40), heading: text(60), subtitle: text(100), paragraphs: z.array(rich(600)).min(1).max(5), stats: z.array(stat).max(3), image }).strict(),
  quote: text(300),
  band,
}).strict());

const challenge = page('challenge', z.object({
  seo,
  hero: hero.extend({ ctas: z.array(cta).min(1).max(2) }).strict(),
  experience: z.object({
    eyebrow: text(40), heading: rich(120), checks: z.array(rich(160)).max(8),
    settings: z.array(z.object({ env: z.enum(ENVS), icon: z.string().max(4), name: text(20), text: text(60) }).strict()).length(4),
  }).strict(),
  book: z.object({ eyebrow: text(40), heading: text(80), lede: text(200), steps: z.array(card).max(3), cta }).strict(),
  band,
}).strict());

const library = page('library', z.object({
  seo,
  hero,
  // 24 chapter names, in order (videos.json "chapter": 1..24 points into this list)
  chapters: z.array(text(40)).length(24),
  progress: z.object({ of: text(40), saved: text(80), continue: text(40), allDone: text(40) }).strict(),
  filters: z.object({ search: text(60), chapters: text(30), types: text(30), levels: text(30), all: text(30), todo: text(30), done: text(30), count: text(40), none: text(80), clear: text(30) }).strict(),
  card: z.object({ day: text(20), min: text(10), done: text(20), soon: text(40) }).strict(),
  envs: z.array(z.object({ env: z.enum(ENVS), label: text(20) }).strict()).length(4),
  modal: z.object({
    close: text(30), dayOf: text(60), intention: text(30), soonHeading: text(40), soonText: text(100),
    finished: text(60), previous: text(30), next: text(30),
  }).strict(),
}).strict());

const lifestyle = page('lifestyle', z.object({
  seo,
  hero: hero.extend({ chips: z.array(text(30)).max(8) }).strict(),
  path: z.object({ eyebrow: text(40), heading: text(80), lede: text(400), cards: z.array(card).max(3), spectrumHeading: text(60), spectrum: z.array(card).length(4) }).strict(),
  pillars: z.object({ eyebrow: text(40), heading: text(80), lede: text(200), items: z.array(card.extend({ chip: text(20) }).strict()).max(4) }).strict(),
  breath: z.object({
    eyebrow: text(40), heading: text(80), lede: text(300),
    techniques: z.array(z.object({ name: text(40), sanskrit: text(40), steps: text(300), benefits: text(100) }).strict()).min(1).max(6),
    orb: z.object({ ready: text(20), in: text(20), hold: text(20), out: text(20), wellDone: text(20), hint: text(100), start: text(30), stop: text(20), again: text(30) }).strict(),
  }).strict(),
  sound: z.object({
    eyebrow: text(40), heading: text(60), text: text(400), chips: z.array(text(30)).max(8), study: rich(400),
    items: z.array(card.extend({ more }).strict()).max(4),
  }).strict(),
  meditation: z.object({
    eyebrow: text(40), heading: text(80), lede: text(200),
    items: z.array(card.extend({ chip: text(30), sub: text(80), more, time: text(60) }).strict()).max(4),
    guided: z.object({ heading: text(60), text: rich(300), cta }).strict(),
  }).strict(),
  limbs: z.object({ eyebrow: text(40), heading: text(80), lede: text(200), items: z.array(z.object({ name: text(20), sub: text(40), text: text(160) }).strict()).length(8) }).strict(),
  readMore: text(30),
  band,
}).strict());

const soon = page('{full-workouts,retreat,store}', z.object({ seo, hero: hero.extend({ ctas: z.array(cta).max(2) }).strict() }).strict());

const contact = page('contact', z.object({
  seo,
  hero,
  form: z.object({
    heading: text(60), note: text(100), nameLabel: text(40), emailLabel: text(40), phoneLabel: text(40), optional: text(20),
    interestsLabel: text(60), interests: z.array(z.object({ id: z.string().regex(/^[a-z-]+$/), label: z.enum(INTERESTS) }).strict()).min(1).max(5),
    messageLabel: text(40), submit: text(30), sending: text(30), sent: text(200), error: text(200), invalid: text(160),
  }).strict(),
  side: z.object({ eyebrow: text(40), heading: text(80), email: rich(200), faqHeading: text(40), faqs: z.array(z.object({ q: text(120), a: rich(400) }).strict()).max(8) }).strict(),
}).strict());

// Legal pages: a list of blocks (heading / paragraph / bullet list).
const block = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('h'), text: text(100) }).strict(),
  z.object({ kind: z.literal('p'), text: rich(1500) }).strict(),
  z.object({ kind: z.literal('ul'), items: z.array(rich(500)).min(1).max(15) }).strict(),
]);
const legal = page('{disclaimer,privacy,terms}', z.object({ seo, hero, updated: text(60), blocks: z.array(block).min(1).max(80) }).strict());

// ---------- the 90 days (videos.json: one row per day, id "day-<n>")
// yt: one YouTube id per setting, or null when that setting has no video (a day with no id at all shows "coming soon").
// duration "m:ss" or "h:mm:ss", null if unknown. The thumbnail is src/assets/thumbs/day-<n>.jpg (YouTube's if missing).
const videos = defineCollection({
  loader: file('src/content/videos.json'),
  schema: z.object({
    id: z.string().regex(/^day-\d{1,2}$/), day: z.number().int().min(1).max(90), title: text(80), chapter: z.number().int().min(1).max(24),
    level: z.enum(['Beginner', 'Moderate', 'Advanced']), type: text(30), duration: z.string().regex(/^(\d{1,2}:)?\d{1,2}:\d{2}$/).nullable(),
    intent: z.string().regex(/^[a-z0-9-]{1,60}$/),
    yt: z.object(Object.fromEntries(ENVS.map((e) => [e, z.string().regex(YT_ID, 'a YouTube id is 11 characters: letters, digits, - or _').nullable()])) as Record<(typeof ENVS)[number], z.ZodNullable<z.ZodString>>).strict(),
  }).strict().refine((v) => v.id === `day-${v.day}`, 'id must be day-<day>'),
});

export const collections = { site, home, challenge, library, lifestyle, soon, contact, legal, videos };
