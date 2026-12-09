import fs from "fs";
import path from "path";
import type { Payload } from "payload";
import { fallbackCars } from "./cars";

/** Loads the placeholder stock into the local database the first time the admin starts. */
export async function seedCars(payload: Payload) {
  if ((process.env.DATABASE_URL || "").startsWith("postgres")) return;

  const existing = await payload.find({ collection: "cars", limit: 1, depth: 0 });
  if (existing.totalDocs > 0) return;

  for (const [index, car] of fallbackCars.entries()) {
    const photos: string[] = [];
    for (const [i, src] of car.images.entries()) {
      const filePath = path.join(process.cwd(), "public", src);
      if (!fs.existsSync(filePath)) continue;
      const media = await payload.create({
        collection: "media",
        data: { alt: `${car.year} ${car.name}, photo ${i + 1}` },
        filePath,
      });
      photos.push(String(media.id));
    }
    if (photos.length === 0) continue;
    await payload.create({
      collection: "cars",
      data: {
        name: car.name,
        year: car.year,
        colour: car.colour,
        body: car.body,
        price: car.price,
        detail: car.detail,
        photos,
        sortOrder: index,
        showOnSite: true,
      },
    });
  }
}
