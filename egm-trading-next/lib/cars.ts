export type Car = {
  id: string;
  name: string;
  year: number;
  colour: string;
  body: string;
  price: string;
  detail: string;
  images: string[];
};

const photos = (id: string, n: number) => Array.from({ length: n }, (_, i) => `/cars/${id}-${i + 1}.jpg`);

/** Bundled stock used to seed Payload, and as a fallback if the CMS cannot be reached. */
export const fallbackCars: Car[] = [
  { id: "audi-a4", name: "Audi A4", year: 2019, colour: "Black", body: "Saloon", price: "£15,995", detail: "Manual · Cloth interior · Tri-zone climate", images: photos("audi-a4", 7) },
  { id: "merc-cla", name: "Mercedes CLA", year: 2017, colour: "White", body: "Coupé", price: "£13,495", detail: "AMG Line · Automatic · Sport seats", images: photos("merc-cla", 7) },
  { id: "jeep-compass", name: "Jeep Compass", year: 2022, colour: "Slate blue", body: "SUV", price: "£9,500", detail: "Black alloys · Roof rails", images: photos("jeep-compass", 3) },
  { id: "audi-a3", name: "Audi A3", year: 2017, colour: "Blue", body: "Saloon", price: "£6,300", detail: "149,026 miles · Automatic", images: photos("audi-a3", 8) },
  { id: "seat-ibiza", name: "SEAT Ibiza", year: 2013, colour: "White", body: "Hatchback", price: "£7,000", detail: "FR · Manual", images: photos("seat-ibiza", 3) },
  { id: "honda-civic", name: "Honda Civic", year: 2012, colour: "Silver", body: "Hatchback", price: "£6,223", detail: "Manual", images: photos("honda-civic", 1) },
];

/** Same list under the name the callback form and its tests already import. */
export const cars = fallbackCars;

export const carMeta = (c: Car) => `${c.year} · ${c.colour} · ${c.body}`;
