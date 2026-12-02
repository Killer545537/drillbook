ALTER TABLE "questions" ADD COLUMN "search" "tsvector" DEFAULT ''::tsvector NOT NULL;--> statement-breakpoint
CREATE INDEX "questions_search_index" ON "questions" USING gin ("search");