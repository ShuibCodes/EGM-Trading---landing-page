import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

type SqlExecutor = Pick<MigrateUpArgs["db"], "execute">;

/** Adds the spec columns without Payload's interactive migration prompt. */
export async function ensureCarSpecColumns(db: SqlExecutor): Promise<void> {
  await db.execute(sql`ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "variant" varchar`);
  await db.execute(sql`ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "description" varchar`);
  await db.execute(sql`ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "slug" varchar`);
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS "cars_slug_idx" ON "cars" ("slug")`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "cars_specs" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "category" varchar NOT NULL,
      CONSTRAINT "cars_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cars"("id") ON DELETE cascade ON UPDATE no action
    )
  `);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_specs_order_idx" ON "cars_specs" ("_order")`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_specs_parent_id_idx" ON "cars_specs" ("_parent_id")`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "cars_specs_items" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "value" varchar NOT NULL,
      CONSTRAINT "cars_specs_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cars_specs"("id") ON DELETE cascade ON UPDATE no action
    )
  `);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_specs_items_order_idx" ON "cars_specs_items" ("_order")`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_specs_items_parent_id_idx" ON "cars_specs_items" ("_parent_id")`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "cars_features" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "category" varchar NOT NULL,
      CONSTRAINT "cars_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cars"("id") ON DELETE cascade ON UPDATE no action
    )
  `);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_features_order_idx" ON "cars_features" ("_order")`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_features_parent_id_idx" ON "cars_features" ("_parent_id")`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "cars_features_items" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      CONSTRAINT "cars_features_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cars_features"("id") ON DELETE cascade ON UPDATE no action
    )
  `);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_features_items_order_idx" ON "cars_features_items" ("_order")`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "cars_features_items_parent_id_idx" ON "cars_features_items" ("_parent_id")`);
}

async function up({ db }: MigrateUpArgs): Promise<void> {
  await ensureCarSpecColumns(db);
}

async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "cars_features_items"`);
  await db.execute(sql`DROP TABLE IF EXISTS "cars_features"`);
  await db.execute(sql`DROP TABLE IF EXISTS "cars_specs_items"`);
  await db.execute(sql`DROP TABLE IF EXISTS "cars_specs"`);
  await db.execute(sql`DROP INDEX IF EXISTS "cars_slug_idx"`);
  await db.execute(sql`ALTER TABLE "cars" DROP COLUMN IF EXISTS "slug"`);
  await db.execute(sql`ALTER TABLE "cars" DROP COLUMN IF EXISTS "description"`);
  await db.execute(sql`ALTER TABLE "cars" DROP COLUMN IF EXISTS "variant"`);
}

export const migrations = [{ name: "20261209_car_specs", up, down }];
