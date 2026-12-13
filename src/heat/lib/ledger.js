// @ts-nocheck
const RUNS = "scorchquest.runs";
const CACHES = "scorchquest.caches";
const NAME = "scorchquest.name";

/** Fallen survivors already on the sand, so the first run is not an empty map. */
const SEEDS = [
  { id: "seed-layla", name: "Layla", hero: "Nour", x: 1040, y: 1180, loot: { water: 2, fabric: 1 } },
  { id: "seed-karim", name: "Karim", hero: "Farid", x: 2680, y: 980, loot: { metal: 2, tech: 1 } },
  { id: "seed-huda", name: "Huda", hero: "Sahar", x: 2460, y: 2480, loot: { water: 1, food: 1 } },
  { id: "seed-omar", name: "Omar", hero: "Rami", x: 1120, y: 2520, loot: { wood: 2, metal: 1 } },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

export function readName() {
  return readJson(NAME, "") || "";
}

export function saveName(name) {
  try {
    localStorage.setItem(NAME, String(name || "").slice(0, 18));
  } catch {
    /* private mode */
  }
}

export function readRuns() {
  const rows = readJson(RUNS, []);
  return Array.isArray(rows) ? rows : [];
}

export function saveRun(run) {
  const rows = readRuns();
  rows.push({
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: run.name,
    score: run.score,
    hero: run.hero,
    day: run.day,
    seconds: run.seconds,
    zones: run.zones,
  });
  rows.sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
  const top = rows.slice(0, 20);
  try {
    localStorage.setItem(RUNS, JSON.stringify(top));
  } catch {
    /* quota */
  }
  return top;
}

export function readCaches() {
  const extra = readJson(CACHES, []);
  return [...SEEDS, ...(Array.isArray(extra) ? extra : [])];
}

export function leaveCache(cache) {
  const extra = readJson(CACHES, []);
  const list = Array.isArray(extra) ? extra : [];
  list.push({
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    ...cache,
  });
  try {
    localStorage.setItem(CACHES, JSON.stringify(list.slice(-12)));
  } catch {
    /* quota */
  }
}
