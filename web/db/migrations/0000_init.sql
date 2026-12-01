CREATE TYPE "public"."asset_kind" AS ENUM('text', 'diagram', 'mixed');--> statement-breakpoint
CREATE TYPE "public"."question_type" AS ENUM('mcq', 'msq', 'numeric');--> statement-breakpoint
CREATE TABLE "assets" (
	"sha256" text PRIMARY KEY NOT NULL,
	"kind" "asset_kind" NOT NULL,
	"text" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "course_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"course_id" text NOT NULL,
	"term" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"discipline" text NOT NULL,
	"weeks" integer NOT NULL,
	"instructor" text NOT NULL,
	"institute" text NOT NULL,
	"nptel_url" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "questions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"course_id" text NOT NULL,
	"week" integer NOT NULL,
	"num" integer NOT NULL,
	"type" "question_type" NOT NULL,
	"marks" double precision NOT NULL,
	"stem_md" text NOT NULL,
	"options" jsonb,
	"answer" jsonb NOT NULL,
	"explanation_official" text,
	"explanation_generated" text,
	"source_page" integer NOT NULL,
	"content_hash" text NOT NULL,
	"seen_in_runs" text[] DEFAULT '{}' NOT NULL,
	CONSTRAINT "questions_contentHash_unique" UNIQUE("content_hash")
);
--> statement-breakpoint
ALTER TABLE "course_runs" ADD CONSTRAINT "course_runs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "questions_course_id_week_index" ON "questions" USING btree ("course_id","week");