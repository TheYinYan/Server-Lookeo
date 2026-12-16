import { z } from "zod";

const imageUrlSchema = z
	.url()
	.refine(
		(url) =>
			url.startsWith("https://res.cloudinary.com/") ||
		url.startsWith("https://images.unsplash.com"),
		{ message: "La URL de la imagen no es válida" },
	);

export const createOutfitSchema = z.object({
	name: z.string().min(1, "El nombre es obligatorio"),
	description: z.string().optional(),
	season: z
		.array(z.enum(["Primavera", "Verano", "Otoño", "Invierno"]))
		.min(1, "Indica al menos una temporada"),
	style: z.array(z.string()).min(1, "Indica al menos un estilo"),
	favorite: z.boolean().default(false),
	imageUrl: imageUrlSchema.optional(),
	itemIds: z
		.array(z.number().int().positive())
		.min(3, "Debes indicar al menos una prenda superior, otra inferior y un calzado")
		.refine((ids) => new Set(ids).size === ids.length, {
			message: "No puede haber prendas duplicadas",
		}),
});
export type CreateOutfitInput = z.infer<typeof createOutfitSchema>;

export const updateOutfitSchema = z
	.object({
		name: z.string().min(1, "El nombre es obligatorio").optional(),
		description: z.string().optional(),
		season: z
			.array(z.enum(["Primavera", "Verano", "Otoño", "Invierno"]))
			.min(1, "Indica al menos una temporada")
			.optional(),
		style: z.array(z.string()).min(1, "Indica al menos un estilo").optional(),
		favorite: z.boolean().optional(),
		imageUrl: imageUrlSchema.optional(),
		itemIds: z
			.array(z.number().int().positive())
			.min(3, "Debes indicar al menos una prenda superior, otra inferior y un calzado")
			.refine((ids) => new Set(ids).size === ids.length, {
				message: "No puede haber prendas duplicadas",
			})
			.optional(),
	})
	.refine((data) => 
		data.name !== undefined ||
		data.description !== undefined ||
		data.season !== undefined ||
		data.style !== undefined ||
		data.favorite !== undefined ||
		data.imageUrl !== undefined ||
		data.itemIds !== undefined
		, {
		message: "Debes proporcionar al menos un campo para actualizar",
	});
	export type UpdateOutfitInput = z.infer<typeof updateOutfitSchema>;
	export const createOutfitDetailsSchema = createOutfitSchema.omit({ imageUrl: true });
	export type CreateOutfitDetailsInput = z.infer<typeof createOutfitDetailsSchema>;

	export const updateOutfitDetailsSchema = z.object({
		name: z.string().min(1).optional(),
		description: z.string().optional(),
		season: z.array(z.enum(["Primavera", "Verano", "Otoño", "Invierno"])).min(1).optional(),
		style: z.array(z.string()).min(1).optional(),
		favorite: z.boolean().optional(),
		itemIds: z
			.array(z.number().int().positive())
			.min(3, "Debes indicar al menos una prenda superior, otra inferior y un calzado")
			.refine((ids) => new Set(ids).size === ids.length, {
				message: "No puede haber prendas duplicadas",
			})
			.optional(),
	});
	export type UpdateOutfitDetailsInput = z.infer<typeof updateOutfitDetailsSchema>;