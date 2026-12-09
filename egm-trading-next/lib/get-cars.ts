import { getPayload } from "payload";
import config from "@payload-config";
import { type Car, carMeta, fallbackCars } from "./cars";

export { carMeta };
export type { Car };

type Photo = { url?: string | null };

function toCar(doc: {
  id: number | string;
  name?: string | null;
  year?: number | null;
  colour?: string | null;
  body?: string | null;
  price?: string | null;
  detail?: string | null;
  photos?: (number | string | Photo)[] | null;
}): Car | null {
  if (!doc.name || doc.year == null || !doc.colour || !doc.body || !doc.price || !doc.detail) return null;
  const images = (doc.photos ?? []).flatMap((photo) => {
    if (typeof photo === "object" && photo?.url) return [photo.url];
    return [];
  });
  if (images.length === 0) return null;
  return {
    id: String(doc.id),
    name: doc.name,
    year: doc.year,
    colour: doc.colour,
    body: doc.body,
    price: doc.price,
    detail: doc.detail,
    images,
  };
}

/** Cars currently shown on the site. Falls back to the bundled list if Payload is unavailable. */
export async function getCars(): Promise<Car[]> {
  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "cars",
      depth: 1,
      limit: 100,
      sort: "sortOrder",
      where: { showOnSite: { equals: true } },
    });
    return docs.flatMap((doc) => {
      const car = toCar(doc);
      return car ? [car] : [];
    });
  } catch (error) {
    console.error("Could not load cars from Payload", error);
    return fallbackCars;
  }
}
