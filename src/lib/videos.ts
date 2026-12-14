// The 90 days (src/content/videos.json), sorted by day, with the derived bits every page needs.
import { getCollection } from "astro:content";
export const ENV_ORDER = ["beach", "meadow", "waterfall", "kaleidoscope"] as const;
export type Day = {
  day: number; title: string; chapter: number; level: string; type: string; duration: string | null; intent: string;
  yt: Record<(typeof ENV_ORDER)[number], string | null>;
};
export async function getDays(): Promise<Day[]> {
  return (await getCollection("videos")).map((e) => e.data as Day).sort((a, b) => a.day - b.day);
}
export const firstId = (d: Day) => ENV_ORDER.map((e) => d.yt[e]).find(Boolean) ?? null;
export const hasVideo = (d: Day) => firstId(d) !== null;
/** "14:16" -> 14, "1:02:30" -> 63 (whole minutes, at least 1); null/unknown -> null. */
export function minutes(d: string | null): number | null {
  const m = /^(?:(\d+):)?(\d+):(\d{2})$/.exec(d ?? "");
  if (!m) return null;
  return Math.max(1, Math.round(+(m[1] ?? 0) * 60 + +m[2] + +m[3] / 60));
}
/** "mind-body-spirit-reset" -> "Mind body spirit reset" */
export const pretty = (s: string) => (s ? s.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) : "");
export const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
