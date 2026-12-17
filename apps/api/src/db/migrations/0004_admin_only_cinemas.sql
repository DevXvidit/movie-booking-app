ALTER TABLE "cinemas" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
UPDATE "cinemas" SET "status" = CASE "status" WHEN 'pending' THEN 'active' ELSE 'inactive' END WHERE "status" IN ('pending', 'rejected');--> statement-breakpoint
ALTER TABLE "cinemas" ALTER COLUMN "status" SET DEFAULT 'active'::text;--> statement-breakpoint
DROP TYPE "public"."cinema_status";--> statement-breakpoint
CREATE TYPE "public"."cinema_status" AS ENUM('active', 'inactive');--> statement-breakpoint
ALTER TABLE "cinemas" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."cinema_status";--> statement-breakpoint
ALTER TABLE "cinemas" ALTER COLUMN "status" SET DATA TYPE "public"."cinema_status" USING "status"::"public"."cinema_status";--> statement-breakpoint
ALTER TABLE "partners" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
UPDATE "partners" SET "status" = CASE "status" WHEN 'pending' THEN 'approved' ELSE 'suspended' END WHERE "status" IN ('pending', 'rejected');--> statement-breakpoint
ALTER TABLE "partners" ALTER COLUMN "status" SET DEFAULT 'approved'::text;--> statement-breakpoint
DROP TYPE "public"."partner_status";--> statement-breakpoint
CREATE TYPE "public"."partner_status" AS ENUM('approved', 'suspended');--> statement-breakpoint
ALTER TABLE "partners" ALTER COLUMN "status" SET DEFAULT 'approved'::"public"."partner_status";--> statement-breakpoint
ALTER TABLE "partners" ALTER COLUMN "status" SET DATA TYPE "public"."partner_status" USING "status"::"public"."partner_status";