CREATE TABLE "email_opt_out" (
	"email" text NOT NULL,
	"kind" text NOT NULL,
	"source" text DEFAULT 'link' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "email_opt_out_email_kind_pk" PRIMARY KEY("email","kind")
);
--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "legal_name" text;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "rc_number" text;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "business_phone" text;