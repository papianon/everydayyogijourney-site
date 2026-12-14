# everydayyogijourney-site

Astro (static) site for https://everydayyogijourney.com. Same architecture as alifebydesign-site.
`npm run build` = `node scripts/check-content.mjs && astro build`. Env: `SITE_URL` (default https://everydayyogijourney.com).

## Where things live (the website-edit agent changes ONLY src/content/**)
| What | File |
|---|---|
| Site name, menu, footer, social links, email, the disclaimer pop-up text, 404 text | `src/content/site.json` |
| Home | `src/content/pages/home.json` |
| 90-Day Challenge overview | `src/content/pages/challenge.json` |
| Video library labels + the 24 chapter names | `src/content/pages/library.json` |
| The 90 days (title, chapter 1-24, level, type, duration, intention, 4 YouTube ids) | `src/content/videos.json` |
| Yogi Lifestyle | `src/content/pages/lifestyle.json` |
| Full Workouts / Retreats / Store (coming soon) | `src/content/pages/full-workouts.json`, `retreat.json`, `store.json` |
| Contact page + form labels + the 5 interests | `src/content/pages/contact.json` |
| Medical disclaimer / Privacy / Terms | `src/content/pages/disclaimer.json`, `privacy.json`, `terms.json` |

Rules (checked at build time by `src/content.config.ts` + `scripts/check-content.mjs`; a bad edit fails the build):
- Text: no `<` or `>`. Rich text: `*italic*`, `**bold**`, `{teal highlight}`, `[label](href)`, a line break `\n` (headings).
- Links: internal pages (`/`, `/90-day-challenge`, `/challenge-videos`, `/yogi-lifestyle`, `/full-workouts`, `/retreat`, `/store`, `/contact`, `/disclaimer`, `/privacy`, `/terms`), `/contact?i=<interest id>`, `link:<key>` from site.json `links` (amazon, email, instagram, facebook, tiktok), or https on allow-listed hosts.
- A link/button with `"gate": true` shows the medical-disclaimer pop-up first (used for links into the video library).
- Videos: `videos.json` row `{"id":"day-N","day":N,...,"yt":{"beach","meadow","waterfall","kaleidoscope"}}`. Each id is exactly 11 characters (letters, digits, `-`, `_`), or `null` = no video for that setting. All 4 null = "Video coming soon". The same id twice in one day is an error. Days run 1..90.
- Duration `"m:ss"` (or `"h:mm:ss"`), `null` if unknown. Shown as whole minutes.
- Contact interests: labels must be exactly one of `90-Day Challenge`, `Full Workouts`, `Yogi Lifestyle`, `Retreats`, `General question` (the board's CONTACT INTAKE keeps only these).
- Images are referenced by key (`hero`, `logo`, `derek`, `path_challenge`, `path_workouts`, `path_lifestyle`, `intro`); files in `src/assets/img`, registered in `src/lib/images.ts`. Day thumbnails: `src/assets/thumbs/day-N.jpg`.

## Off-limits for content edits
`src/content.config.ts`, `src/lib/**`, `src/components/**`, `src/layouts/**`, `src/pages/**`, `src/scripts/**`, `src/styles/**`, `scripts/**`, config files.
The contact-form endpoint is in `src/pages/contact.astro` (CONTACT_ENDPOINT) on purpose, outside src/content.

## Browser storage (this device only)
`eyj_done` (days marked done), `eyj_env` (last setting), `eyj_disclaimer` (pop-up accepted).

`reference/` = the approved design sources (template.html, build.py, videos.json), kept for comparison.
