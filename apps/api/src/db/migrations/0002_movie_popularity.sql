ALTER TABLE "movies" ADD COLUMN "popularity" real DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "movies_release_date" ON "movies" USING btree ("release_date");