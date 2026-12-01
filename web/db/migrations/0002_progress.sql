CREATE TYPE "public"."attempt_mode" AS ENUM('practice', 'review', 'mock');--> statement-breakpoint
CREATE TABLE "attempts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "attempts_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"question_id" integer NOT NULL,
	"mode" "attempt_mode" NOT NULL,
	"answer" jsonb NOT NULL,
	"correct" boolean NOT NULL,
	"mock_session_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mock_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"course_id" text NOT NULL,
	"week" integer NOT NULL,
	"seconds" integer NOT NULL,
	"submitted_at" timestamp DEFAULT now() NOT NULL,
	"score" double precision NOT NULL,
	"max_score" double precision NOT NULL
);
--> statement-breakpoint
CREATE TABLE "review_state" (
	"user_id" text NOT NULL,
	"question_id" integer NOT NULL,
	"due" timestamp NOT NULL,
	"last_review" timestamp,
	"state" smallint NOT NULL,
	"reps" integer NOT NULL,
	"lapses" integer NOT NULL,
	"memory" jsonb NOT NULL,
	CONSTRAINT "review_state_user_id_question_id_pk" PRIMARY KEY("user_id","question_id")
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_mock_session_id_mock_sessions_id_fk" FOREIGN KEY ("mock_session_id") REFERENCES "public"."mock_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_sessions" ADD CONSTRAINT "mock_sessions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_sessions" ADD CONSTRAINT "mock_sessions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_state" ADD CONSTRAINT "review_state_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_state" ADD CONSTRAINT "review_state_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attempts_user_id_question_id_index" ON "attempts" USING btree ("user_id","question_id");--> statement-breakpoint
CREATE INDEX "attempts_user_id_created_at_index" ON "attempts" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "mock_sessions_user_id_course_id_index" ON "mock_sessions" USING btree ("user_id","course_id");--> statement-breakpoint
CREATE INDEX "review_state_user_id_due_index" ON "review_state" USING btree ("user_id","due");