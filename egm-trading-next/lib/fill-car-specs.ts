import type { Payload } from "payload";
import records from "../data/car-specs.json";

type SpecRecord = {
  name: string;
  year: number;
  slug: string;
  variant?: string;
  description?: string;
  specs?: { category: string; items: { label: string; value: string }[] }[];
  features?: { category: string; items: { name: string }[] }[];
};

/** Copies listing specs onto cars that do not have any yet, so edits in the admin are left alone. */
export async function fillCarSpecs(payload: Payload) {
  const rows = records as SpecRecord[];
  const existing = await payload.find({ collection: "cars", limit: 200, depth: 0 });
  const updated: string[] = [];
  const missed: string[] = [];

  for (const row of rows) {
    const match = existing.docs.find((car) => car.name === row.name && car.year === row.year);
    if (!match) {
      missed.push(`${row.year} ${row.name}`);
      continue;
    }
    if (Array.isArray(match.specs) && match.specs.length > 0) continue;
    await payload.update({
      collection: "cars",
      id: match.id,
      data: {
        slug: match.slug || row.slug,
        variant: row.variant || "",
        description: row.description || "",
        specs: row.specs,
        features: row.features,
      },
    });
    updated.push(row.slug);
  }

  if (updated.length) payload.logger.info(`Filled specs and features for ${updated.length} cars`);
  return { updated, missed };
}
