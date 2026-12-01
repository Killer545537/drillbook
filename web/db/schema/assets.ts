import { integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

export const assetKind = pgEnum("asset_kind", ["text", "diagram", "mixed"]);

export const assets = pgTable("assets", {
  // The bytes live in R2 at assets/{sha256}.webp.
  sha256: text().primaryKey(),
  kind: assetKind().notNull(),
  text: text().notNull(),
  width: integer().notNull(),
  height: integer().notNull(),
});
