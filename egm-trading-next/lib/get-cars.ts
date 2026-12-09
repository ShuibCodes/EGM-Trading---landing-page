import { getPayload } from "payload";
import config from "@payload-config";
import { type Car, type FeatureGroup, type SpecGroup, carMeta, carSlug, fallbackCars } from "./cars";

export { carMeta };
export type { Car };

type Photo = { url?: string | null };
type SpecRow = { label?: string | null; value?: string | null };
type FeatureRow = { name?: string | null };

function textGroups(
  raw: { category?: string | null; items?: SpecRow[] | null }[] | null | undefined,
): SpecGroup[] {
  return (raw ?? []).flatMap((group) => {
    const category = group?.category?.trim() ?? "";
    const items = (group?.items ?? []).flatMap((item) => {
      const label = item?.label?.trim() ?? "";
      const value = item?.value?.trim() ?? "";
      return label && value ? [{ label, value }] : [];
    });
    return category && items.length ? [{ category, items }] : [];
  });
}

function featureGroups(
  raw: { category?: string | null; items?: FeatureRow[] | null }[] | null | undefined,
): FeatureGroup[] {
  return (raw ?? []).flatMap((group) => {
    const category = group?.category?.trim() ?? "";
    const items = (group?.items ?? []).flatMap((item) => {
      const name = item?.name?.trim() ?? "";
      return name ? [name] : [];
    });
    return category && items.length ? [{ category, items }] : [];
  });
}

function toCar(doc: {
  id: number | string;
  slug?: string | null;
  name?: string | null;
  year?: number | null;
  colour?: string | null;
  body?: string | null;
  price?: string | null;
  detail?: string | null;
  variant?: string | null;
  description?: string | null;
  specs?: { category?: string | null; items?: SpecRow[] | null }[] | null;
  features?: { category?: string | null; items?: FeatureRow[] | null }[] | null;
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
    slug: doc.slug?.trim() || carSlug(doc.year, doc.name),
    name: doc.name,
    year: doc.year,
    colour: doc.colour,
    body: doc.body,
    price: doc.price,
    detail: doc.detail,
    variant: doc.variant?.trim() || undefined,
    description: doc.description?.trim() || undefined,
    images,
    specs: textGroups(doc.specs),
    features: featureGroups(doc.features),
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

export async function getCarBySlug(slug: string): Promise<Car | null> {
  const cars = await getCars();
  return cars.find((car) => car.slug === slug) ?? null;
}
