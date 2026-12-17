ALTER TABLE "screens" DROP CONSTRAINT "screens_cinema_name";--> statement-breakpoint
CREATE UNIQUE INDEX "screens_open_name" ON "screens" USING btree ("cinema_id","name") WHERE "screens"."is_active";