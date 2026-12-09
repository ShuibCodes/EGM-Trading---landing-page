import { postgresAdapter } from "@payloadcms/db-postgres";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { mcpPlugin } from "@payloadcms/plugin-mcp";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Cars } from "./collections/Cars";
import { Media } from "./collections/Media";
import { Users } from "./collections/Users";
import { fillCarSpecs } from "./lib/fill-car-specs";
import { migrations } from "./migrations";
import { seedCars } from "./lib/seed-cars";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const databaseUrl = process.env.DATABASE_URL || "";
const usePostgres = databaseUrl.startsWith("postgres");

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: { titleSuffix: "— EGM Trading" },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Cars],
  onInit: async (payload) => {
    await seedCars(payload);
    await fillCarSpecs(payload);
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: usePostgres
    ? postgresAdapter({
        pool: { connectionString: databaseUrl },
        prodMigrations: migrations,
        push: process.env.PAYLOAD_DB_PUSH === "true",
      })
    : sqliteAdapter({
        push: true,
        client: { url: databaseUrl },
      }),
  sharp,
  plugins: [
    vercelBlobStorage({
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
    mcpPlugin({
      userCollection: "users",
      collections: {
        cars: {
          enabled: true,
          description: "Cars shown on the EGM Trading website. Edit price, description, specifications, features, photos, and whether a car is visible.",
        },
        media: {
          enabled: true,
          description: "Photos attached to cars on the website.",
        },
      },
    }),
  ],
});
