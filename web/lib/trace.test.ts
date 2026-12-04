import assert from "node:assert/strict";
import { test } from "node:test";

import { dropQueries } from "./trace.ts";

test("span URLs lose their query strings", () => {
  const attributes = {
    "http.target": "/api/auth/callback/google?code=secret&state=s",
    "http.url": "https://example.test/sql",
    "course.week": 1,
  };
  dropQueries(attributes);
  assert.deepEqual(attributes, {
    "http.target": "/api/auth/callback/google",
    "http.url": "https://example.test/sql",
    "course.week": 1,
  });
});
