import { env } from "../env.ts";

/** The images of these hashes not yet served from R2 (a HEAD on the public URL each). POST /api/ingest refuses a week
 * that points at one, so the site never shows a broken image. */
export async function missingAssets(shas: string[]) {
  if (shas.length === 0) return [];
  const base = env.ASSETS_URL;
  if (base === undefined) return shas;
  const found = await Promise.all(
    shas.map(async (sha) => (await fetch(`${base}/assets/${sha}.webp`, { method: "HEAD", cache: "no-store" })).ok),
  );
  return shas.filter((_, i) => found[i] !== true);
}
