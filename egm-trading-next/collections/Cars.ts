import type { CollectionConfig } from "payload";
import { carSlug } from "@/lib/cars";

const staff = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const Cars: CollectionConfig = {
  slug: "cars",
  labels: { singular: "Car", plural: "Cars" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "price", "year", "showOnSite"],
    group: "Website",
    description: "These cars appear on the website. Specs and features show on each car’s own page. Untick “Show on the website” to hide one without deleting it. The first photo is the cover.",
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data?.slug && typeof data?.name === "string" && typeof data.year === "number") {
          data.slug = carSlug(data.year, data.name);
        }
        return data;
      },
    ],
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
      admin: { description: "One line under the price on the stock card. Mileage, gearbox, trim." },
    },
    {
      name: "variant",
      type: "text",
      label: "Variant",
      admin: { placeholder: "1.6 TDI Sport S Tronic Euro 6 (s/s) 4dr", description: "The full model line, shown under the name on the car page." },
    },
    {
      name: "description",
      type: "textarea",
      label: "Full description",
      admin: { description: "The longer write-up on the car page. Leave blank to hide it." },
    },
    {
      name: "specs",
      type: "array",
      label: "Specifications",
      labels: { singular: "Spec section", plural: "Spec sections" },
      admin: {
        initCollapsed: true,
        description: "Add a section such as Overview, Performance, or Running costs, then add each spec inside it.",
      },
      fields: [
        { name: "category", type: "text", required: true, label: "Section" },
        {
          name: "items",
          type: "array",
          label: "Specs",
          labels: { singular: "Spec", plural: "Specs" },
          fields: [
            { name: "label", type: "text", required: true, label: "Label" },
            { name: "value", type: "text", required: true, label: "Value" },
          ],
        },
      ],
    },
    {
      name: "features",
      type: "array",
      label: "Features",
      labels: { singular: "Feature section", plural: "Feature sections" },
      admin: {
        initCollapsed: true,
        description: "Add a section such as Interior or Safety, then add each feature inside it.",
      },
      fields: [
        { name: "category", type: "text", required: true, label: "Section" },
        {
          name: "items",
          type: "array",
          label: "Features",
          labels: { singular: "Feature", plural: "Features" },
          fields: [{ name: "name", type: "text", required: true, label: "Feature" }],
        },
      ],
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
    {
      name: "slug",
      type: "text",
      unique: true,
      index: true,
      label: "Page address",
      admin: {
        position: "sidebar",
        description: "Used in the car page link, for example 2017-audi-a3. Filled in automatically if you leave it blank.",
      },
    },
  ],
};
