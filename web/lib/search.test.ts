import assert from "node:assert/strict";
import { test } from "node:test";

import { MATCH_END, MATCH_START, plainMath, snippetRuns } from "./search.ts";

test("spells out LaTeX inside math", () => {
  assert.equal(plainMath(String.raw`O(n \log n)`), "O(n log n)");
  assert.equal(plainMath("O(n^2)"), "O(n²)");
  assert.equal(plainMath("e_3 and e_{14}"), "e₃ and e₁₄");
  assert.equal(plainMath(String.raw`\text{Cost}_i = j - i + 1`), "Cost_i = j - i + 1");
  assert.equal(plainMath(String.raw`149 - 121 = \boxed{28}`), "149 - 121 = 28");
  assert.equal(plainMath(String.raw`u \in X, \Theta(n)`), "u ∈ X, Θ(n)");
});

test("snippet runs: math made readable, prose braces kept, matches flagged", () => {
  const headline = String.raw`From vertices {1, 2}, ${MATCH_START}Kruskal${MATCH_END} on *G* runs in $O(E \log E)$ and is\_\_.`;
  assert.deepEqual(snippetRuns(headline), [
    { text: "From vertices {1, 2}, ", match: false },
    { text: "Kruskal", match: true },
    { text: " on G runs in O(E log E) and is__.", match: false },
  ]);
});
