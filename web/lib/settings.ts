// Study preferences, kept in this browser's localStorage until accounts exist (build step 9).
export type Settings = { reveal: boolean; shuffle: boolean; ledger: boolean; pace: number };

export const DEFAULT_SETTINGS: Settings = { reveal: true, shuffle: false, ledger: true, pace: 90 };
const KEY = "drillbook:settings";

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Saved settings over the defaults; anything missing or of the wrong type falls back to its default. */
export function parseSettings(raw: string | null): Settings {
  let stored: unknown = {};
  try {
    stored = JSON.parse(raw ?? "{}");
  } catch {
    // ponytail: a corrupt entry is treated as empty; the next save overwrites it.
  }
  const s: Record<string, unknown> = isRecord(stored) ? stored : {};
  return {
    reveal: typeof s.reveal === "boolean" ? s.reveal : DEFAULT_SETTINGS.reveal,
    shuffle: typeof s.shuffle === "boolean" ? s.shuffle : DEFAULT_SETTINGS.shuffle,
    ledger: typeof s.ledger === "boolean" ? s.ledger : DEFAULT_SETTINGS.ledger,
    pace: typeof s.pace === "number" ? s.pace : DEFAULT_SETTINGS.pace,
  };
}

/** The raw stored value: a stable snapshot for useSyncExternalStore. Null on the server. */
export const storedSettings = () => (typeof localStorage === "undefined" ? null : localStorage.getItem(KEY));
export const readSettings = () => parseSettings(storedSettings());

export function writeSettings(settings: Settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

export const noSubscribe = () => () => {};
