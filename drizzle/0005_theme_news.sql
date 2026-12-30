-- People who asked to be emailed about new themes
CREATE TABLE "theme_news_signup" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	CONSTRAINT "theme_news_signup_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "theme_news_signup" ENABLE ROW LEVEL SECURITY;
