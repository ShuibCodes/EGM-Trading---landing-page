import { getPayload } from "payload";
import config from "@payload-config";
import { fillCarSpecs } from "../lib/fill-car-specs";

async function main() {
  const databaseUrl = process.env.DATABASE_URL || "";
  if (!databaseUrl.startsWith("postgres") && !databaseUrl.startsWith("file:")) {
    throw new Error("DATABASE_URL must be Postgres or a local SQLite file.");
  }
  const payload = await getPayload({ config });
  const result = await fillCarSpecs(payload);
  console.log(JSON.stringify(result));
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
