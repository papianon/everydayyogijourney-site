#!/usr/bin/env node
// check-content.mjs (HELPER-owned): cross-entry rules the per-entry zod schemas (src/content.config.ts) can't express.
//   usage: node scripts/check-content.mjs   (runs on the JSON sources, no build needed; exit 1 on a problem)
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const C = join(ROOT, 'src', 'content');
const load = (f) => JSON.parse(readFileSync(join(C, f), 'utf8'));
const errs = [], notes = [];
const YT = /^[A-Za-z0-9_-]{11}$/;
const ENVS = ['beach', 'meadow', 'waterfall', 'kaleidoscope'];

// ---- the 90 days
const days = load('videos.json');
if (!Array.isArray(days)) errs.push('videos.json: must be a list');
const seenDay = new Set(), seenId = new Map();
for (const d of days) {
  const at = `videos.json day ${d.day}`;
  if (seenDay.has(d.day)) errs.push(`${at}: duplicate day`);
  seenDay.add(d.day);
  if (d.id !== `day-${d.day}`) errs.push(`${at}: id must be "day-${d.day}"`);
  const mine = new Set();
  for (const e of ENVS) {
    const id = d.yt?.[e];
    if (id === null) continue;
    if (typeof id !== 'string' || !YT.test(id)) { errs.push(`${at}: ${e} is not a YouTube id (11 characters: letters, digits, - or _), or null for "no video": ${JSON.stringify(id)}`); continue; }
    if (mine.has(id)) errs.push(`${at}: the same video is used for two settings (${e}); set the second one to null`);
    mine.add(id);
    if (seenId.has(id)) notes.push(`${at} ${e} uses the same video as ${seenId.get(id)}`);
    else seenId.set(id, `day ${d.day} ${e}`);
  }
  for (const e of Object.keys(d.yt || {})) if (!ENVS.includes(e)) errs.push(`${at}: unknown setting "${e}" (use ${ENVS.join(', ')})`);
  if (!existsSync(join(ROOT, 'src', 'assets', 'thumbs', `day-${d.day}.jpg`))) notes.push(`${at}: no thumbnail file, YouTube's is used`);
}
for (let n = 1; n <= 90; n++) if (!seenDay.has(n)) errs.push(`videos.json: day ${n} is missing (days must run 1..90)`);

// ---- chapters: every day's chapter has a name
const lib = load('pages/library.json');
for (const d of days) if (!lib.chapters?.[d.chapter - 1]) errs.push(`videos.json day ${d.day}: chapter ${d.chapter} has no name in pages/library.json "chapters"`);

// ---- contact interests: unique ids, unique labels
const c = load('pages/contact.json');
const ids = c.form.interests.map((i) => i.id), labels = c.form.interests.map((i) => i.label);
if (new Set(ids).size !== ids.length) errs.push('pages/contact.json: interests ids must be unique');
if (new Set(labels).size !== labels.length) errs.push('pages/contact.json: interests labels must be unique');
// every /contact?i=<id> link points at a real interest
for (const f of ['site.json', 'pages/home.json', 'pages/challenge.json', 'pages/lifestyle.json', 'pages/full-workouts.json', 'pages/retreat.json', 'pages/store.json', 'pages/contact.json']) {
  for (const m of readFileSync(join(C, f), 'utf8').matchAll(/\/contact\?i=([a-z-]+)/g)) if (!ids.includes(m[1])) errs.push(`${f}: /contact?i=${m[1]} is not an interest id in pages/contact.json`);
}

const avail = days.filter((d) => ENVS.some((e) => d.yt?.[e])).length;
for (const n of notes) console.log(`note: ${n}`);
console.log(errs.length ? `FAIL:\n${errs.join('\n')}` : `PASS: content cross-checks (${days.length} days, ${avail} with videos)`);
process.exit(errs.length ? 1 : 0);
