import fs from "fs";
import path from "path";
import { getPayload } from "payload";
import config from "@payload-config";

type StockCar = {
  body: string;
  colour: string;
  engine: string;
  fuel: string;
  gearbox: string;
  make: string;
  mileage: number;
  model: string;
  price: string;
  priceAmount: number;
  title: string;
  trim: string;
  year: number;
};

const stockDir = path.join(process.cwd(), "EGM-autotrader-stock");

function slug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function carName(car: StockCar) {
  return car.model.toLowerCase().startsWith(car.make.toLowerCase()) ? car.model : `${car.make} ${car.model}`;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL || "";
  if (!databaseUrl.startsWith("postgres")) {
    throw new Error("Refusing to import unless DATABASE_URL is a Postgres URL.");
  }

  const cars = JSON.parse(fs.readFileSync(path.join(stockDir, "cars.json"), "utf8")) as StockCar[];
  cars.sort((a, b) => a.priceAmount - b.priceAmount);

  const payload = await getPayload({ config });

  const existingCars = await payload.find({ collection: "cars", limit: 200, depth: 0 });
  for (const car of existingCars.docs) {
    await payload.delete({ collection: "cars", id: car.id });
  }
  const existingMedia = await payload.find({ collection: "media", limit: 1000, depth: 0 });
  for (const photo of existingMedia.docs) {
    await payload.delete({ collection: "media", id: photo.id });
  }

  const created: { name: string; photos: number }[] = [];
  for (const [index, car] of cars.entries()) {
    const folder = path.join(stockDir, slug(car.title));
    const files = fs
      .readdirSync(folder)
      .filter((file) => file.toLowerCase().endsWith(".jpg"))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const name = carName(car);
    const photos: number[] = [];
    for (const [photoIndex, file] of files.entries()) {
      const media = await payload.create({
        collection: "media",
        data: { alt: `${car.year} ${name}, photo ${photoIndex + 1}` },
        filePath: path.join(folder, file),
      });
      photos.push(media.id as number);
    }
    await payload.create({
      collection: "cars",
      data: {
        name,
        year: car.year,
        colour: car.colour,
        body: car.body,
        price: car.price,
        detail: `${car.mileage.toLocaleString("en-GB")} miles · ${car.gearbox} · ${car.engine} ${car.fuel} · ${car.trim}`,
        photos,
        sortOrder: index,
        showOnSite: true,
      },
    });
    created.push({ name, photos: photos.length });
    console.log(`saved ${name} (${photos.length} photos)`);
  }

  console.log(JSON.stringify({ cars: created.length, photos: created.reduce((sum, car) => sum + car.photos, 0) }));
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
