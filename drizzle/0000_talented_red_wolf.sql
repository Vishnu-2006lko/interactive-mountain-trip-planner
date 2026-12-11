CREATE TABLE IF NOT EXISTS "route_estimates" (
	"from_id" varchar(64) NOT NULL,
	"to_id" varchar(64) NOT NULL,
	"travel_style" varchar(16) NOT NULL,
	"plan" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "route_estimates_from_id_to_id_travel_style_pk" PRIMARY KEY("from_id","to_id","travel_style")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "saved_trips" (
	"id" serial PRIMARY KEY NOT NULL,
	"from_id" varchar(64) NOT NULL,
	"to_id" varchar(64) NOT NULL,
	"from_name" text NOT NULL,
	"to_name" text NOT NULL,
	"days" integer NOT NULL,
	"travel_style" varchar(16) NOT NULL,
	"total_cost" integer NOT NULL,
	"one_way_minutes" integer NOT NULL,
	"breakdown" jsonb NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
