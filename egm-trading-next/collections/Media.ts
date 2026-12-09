import type { CollectionConfig } from "payload";

const staff = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Photo", plural: "Photos" },
  admin: {
    group: "Website",
    description: "Photos used on the car listings. You can also upload them while editing a car.",
  },
  access: {
    read: () => true,
    create: staff,
    update: staff,
    delete: staff,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      label: "Description",
      admin: { description: "A short description of the photo, for screen readers." },
    },
  ],
  upload: {
    mimeTypes: ["image/*"],
  },
};
