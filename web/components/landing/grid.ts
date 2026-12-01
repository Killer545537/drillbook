// Decorative grids from the design: s = mastered, a = needs work / accent, f = filled, . = empty.
export const grid = (pattern: string, tones: Record<string, string>) =>
  pattern.split("").map((c, id) => ({ id, tone: tones[c] ?? "" }));
