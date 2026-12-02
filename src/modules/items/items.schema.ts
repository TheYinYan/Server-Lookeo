import { z } from "zod";

const imageUrlSchema = z
  .url({ error: "Debe ser una URL válida" })
  .refine(
    (url) =>
      url.startsWith("https://res.cloudinary.com/") ||
      url.startsWith("https://images.unsplash.com/"),
    {
      message: "La URL debe ser de Cloudinary o Unsplash (imagen no válida)",
    }
  );

export const createItemSchema = z.object({
  type: z.string().min(1, "El tipo es obligatorio"),
  category: z.enum([
	"Parte superior",
	"Parte inferior",
	"Calzado",
	"Complementos",
  ]),
  color: z.array(z.string()).min(1, "Indica al menos un color"),
  season: z.array(z.enum(["Primavera", "Verano", "Otoño", "Invierno"])),
  style: z.array(z.string()),
  imgUrl: z.array(imageUrlSchema).min(1, "Debe haber al menos una imagen"),
  notes: z.string().default(""),
  favorite: z.boolean().default(false),
});
export type CreateItemInput = z.infer<typeof createItemSchema>;
export const createItemDetailsSchema = createItemSchema.omit({ imgUrl: true });
export type CreateItemDetailsInput = z.infer<typeof createItemDetailsSchema>;

export const updateItemSchema = createItemSchema
  .partial()
  .extend({
    notes: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Debes proporcionar al menos un campo para actualizar",
  });
export type UpdateItemInput = z.infer<typeof updateItemSchema>;

export const updateItemDetailsSchema = createItemDetailsSchema
  .partial()
  .extend({
    notes: z.string().optional(),
  });
export type UpdateItemDetailsInput = z.infer<typeof updateItemDetailsSchema>;