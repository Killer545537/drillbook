import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { Week } from "./questions.ts";

const evals = join(import.meta.dirname, "../ingest/evals");
const files = globSync("*/w*/questions.json", { cwd: evals })
  .toSorted()
  .map((f) => join(evals, f));
// The broken cases below are written against this week's layout, so they use it by name, not whichever eval sorts first.
const first = join(evals, "noc26_cs173/w01/questions.json");
if (!files.includes(first)) throw new Error(`missing the base eval ${first}`);
const load = (file: string) => JSON.parse(readFileSync(file, "utf8"));

for (const file of files)
  test(`accepts ${file.slice(evals.length + 1)}`, () => {
    const result = Week.safeParse(load(file));
    assert.ok(result.success, result.error?.message);
  });

// Each case breaks one rule in a copy of noc26_cs173 Week 1 (Q1 mcq, Q3 numeric, Q7 msq).
const sha = "a".repeat(64);
const broken: [string, (w: any) => void][] = [
  [
    "mcq answer that is not an option",
    (w) => {
      w.questions[0].answer = "z";
    },
  ],
  [
    "msq with no answer",
    (w) => {
      w.questions[6].answer = [];
    },
  ],
  [
    "msq answer listed twice",
    (w) => {
      w.questions[6].answer = ["b", "b"];
    },
  ],
  [
    "duplicate option key",
    (w) => {
      w.questions[0].options[1].key = "a";
    },
  ],
  [
    "numeric answer that is not an integer",
    (w) => {
      w.questions[2].answer = 4.5;
    },
  ],
  [
    "numeric question with options",
    (w) => {
      w.questions[2].options = w.questions[0].options;
    },
  ],
  [
    "mcq answer given as a list",
    (w) => {
      w.questions[0].answer = ["b"];
    },
  ],
  [
    "unknown field",
    (w) => {
      w.questions[0].hint = "x";
    },
  ],
  [
    "duplicate question number",
    (w) => {
      w.questions[1].num = 1;
    },
  ],
  [
    "asset reference with no entry",
    (w) => {
      w.questions[0].stem += `\n\n![](asset:${sha})`;
    },
  ],
  [
    "asset key that is not a SHA-256",
    (w) => {
      w.assets["9f2c"] = { kind: "diagram", text: "x", w: 1, h: 1 };
    },
  ],
  [
    "hyphenated run id",
    (w) => {
      w.course = "noc26-cs173";
    },
  ],
  [
    "empty explanation string",
    (w) => {
      w.questions[0].explanation.generated = "";
    },
  ],
];

for (const [name, breakIt] of broken)
  test(`rejects ${name}`, () => {
    const week = load(first);
    breakIt(week);
    assert.equal(Week.safeParse(week).success, false);
  });

test("accepts an asset reference that resolves", () => {
  const week = load(first);
  week.questions[0].stem += `\n\n![](asset:${sha})`;
  week.assets[sha] = { kind: "diagram", text: "A graph", w: 820, h: 410 };
  assert.ok(Week.safeParse(week).success);
});
