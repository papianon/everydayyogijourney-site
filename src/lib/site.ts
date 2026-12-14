// Site-wide data (wraps the "site" content collection) + page-entry helper.
import { getEntry } from "astro:content";
export { resolveHref, linkAttrs } from "./inline";

export async function getSiteData() {
  const entry = await getEntry("site", "site");
  if (!entry) throw new Error("src/content/site.json is missing");
  return entry.data;
}

/** One page's JSON (src/content/pages/<id>.json) from a collection; fails the build if it's missing. */
export async function pageData<T = any>(collection: string, id: string): Promise<T> {
  const e = await getEntry(collection as any, id);
  if (!e) throw new Error(`src/content/pages/${id}.json is missing`);
  return e.data as T;
}
