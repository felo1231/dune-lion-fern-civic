// @ts-nocheck
/** Local sprite sheets shipped with the game — no remote host. */
export function gameAsset(key) {
  if (!key || typeof key !== "string") return "";
  const safe = key.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
  return `/heat/sprites/${safe}.png`;
}
