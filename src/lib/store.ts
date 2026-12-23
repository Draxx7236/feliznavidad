import type { Hung } from "@/scene/engine";

/* Progress is remembered on her device only. Nothing is sent anywhere. */

export type Saved = { opened: string[]; hung: Hung[]; redeemed: number[]; ended: boolean };

const KEY = "feliznavidad:v1";
export const fresh: Saved = { opened: [], hung: [], redeemed: [], ended: false };

export function load(): Saved {
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return fresh;
  }
}

export function save(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Private browsing can refuse storage. The site still works without it.
  }
}
