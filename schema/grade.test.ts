import assert from "node:assert/strict";
import { test } from "node:test";

import { type Gradable, grade, type Response } from "./grade.ts";

const mcq: Gradable = { type: "mcq", answer: "b" };
const msq: Gradable = { type: "msq", answer: ["b", "d"] };
const numeric: Gradable = { type: "numeric", answer: 49_500 };

const cases: [string, Gradable, Response, boolean][] = [
  ["mcq right key", mcq, "b", true],
  ["mcq wrong key", mcq, "a", false],
  ["mcq given as a list", mcq, ["b"], false],
  ["msq exact set", msq, ["b", "d"], true],
  ["msq in another order", msq, ["d", "b"], true],
  ["msq subset gets no partial credit", msq, ["b"], false],
  ["msq superset", msq, ["b", "c", "d"], false],
  ["msq duplicate key does not count twice", msq, ["b", "b"], false],
  ["msq given as a string", msq, "b", false],
  ["numeric exact", numeric, 49_500, true],
  ["numeric off by one", numeric, 49_501, false],
  ["numeric as a string", numeric, "49500", false],
];

for (const [name, question, response, expected] of cases)
  test(name, () => {
    assert.equal(grade(question, response), expected);
  });
