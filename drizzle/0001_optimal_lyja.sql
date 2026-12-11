CREATE TABLE IF NOT EXISTS "transport_gateways" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"network" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
