// Image keys the content files may reference ({"key": "hero", "alt": ""}). Only these exist; content.config.ts IMAGE_KEYS lists the same keys.
import hero from "../assets/img/hero.jpg";
import logo from "../assets/img/logo.png";
import derek from "../assets/img/derek.jpg";
import pathChallenge from "../assets/img/path-challenge.jpg";
import pathWorkouts from "../assets/img/path-workouts.jpg";
import pathLifestyle from "../assets/img/path-lifestyle.jpg";
import intro from "../assets/img/intro.jpg";
import type { ImageMetadata } from "astro";

export const images = { hero, logo, derek, path_challenge: pathChallenge, path_workouts: pathWorkouts, path_lifestyle: pathLifestyle, intro } as const;
export type ImageKey = keyof typeof images;

// Day thumbnails: src/assets/thumbs/day-<n>.jpg (optional; a day without one falls back to its YouTube thumbnail).
const thumbFiles = import.meta.glob<{ default: ImageMetadata }>("../assets/thumbs/day-*.{jpg,png,webp}", { eager: true });
export const thumbs: Record<number, ImageMetadata> = Object.fromEntries(
  Object.entries(thumbFiles).map(([p, m]) => [Number(/day-(\d+)\./.exec(p)![1]), m.default]),
);
