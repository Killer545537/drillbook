import { writeFileSync } from "node:fs";

import * as z from "zod";

import { Week } from "./questions.ts";

const out = new URL("./questions.schema.json", import.meta.url);
writeFileSync(out, JSON.stringify(z.toJSONSchema(Week), null, 2) + "\n");
