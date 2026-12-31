-- Ads and social posts, and the accounts each one brought in
CREATE TABLE "ad" (
	"name" text PRIMARY KEY NOT NULL,
	"costCents" integer DEFAULT 0 NOT NULL,
	"visits" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "ad" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_ad" (
	"userId" text PRIMARY KEY NOT NULL,
	"adName" text NOT NULL,
	"createdAt" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "user_ad" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "user_ad" ADD CONSTRAINT "user_ad_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_ad" ADD CONSTRAINT "user_ad_adName_ad_name_fk" FOREIGN KEY ("adName") REFERENCES "public"."ad"("name") ON DELETE no action ON UPDATE no action;
