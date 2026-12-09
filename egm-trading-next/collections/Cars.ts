import type { CollectionConfig } from "payload";

const staff = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const Cars: CollectionConfig = {
  slug: "cars",
  labels: { singular: "Car", plural: "Cars" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "price", "year", "showOnSite"],
    group: "Website",
    description: "These cars appear on the website. Untick “Show on the website” to hide one without deleting it. The first photo is the cover.",
  },
  access: {
    read: () => true,
    create: staff,
    update: staff,
    delete: staff,
  },
  defaultSort: "sortOrder",
  fields: [
    { name: "name", type: "text", required: true, label: "Car name" },
    {
      name: "year",
      type: "number",
      required: true,
      min: 1980,
      max: 2100,
    },
    { name: "colour", type: "text", required: true, label: "Colour" },
    {
      name: "body",
      type: "text",
      required: true,
      label: "Body type",
      admin: { placeholder: "Saloon, SUV, Hatchback…" },
    },
    {
      name: "price",
      type: "text",
      required: true,
      admin: {
        placeholder: "£15,995",
        description: "Type the price exactly as it should appear, including the £ sign.",
      },
    },
    {
      name: "detail",
      type: "text",
      required: true,
      label: "Short description",
      admin: { description: "One line under the price. Mileage, gearbox, trim." },
    },
    {
      name: "photos",
      type: "upload",
      relationTo: "media",
      hasMany: true,
      required: true,
      label: "Photos",
      admin: { description: "Drag to reorder. The first photo is the one visitors see first." },
    },
    {
      name: "sortOrder",
      type: "number",
      label: "Order on the page",
      defaultValue: 0,
      admin: {
        position: "sidebar",
        description: "Lower numbers appear first.",
      },
    },
    {
      name: "showOnSite",
      type: "checkbox",
      label: "Show on the website",
      defaultValue: true,
      admin: { position: "sidebar" },
    },
  ],
};
