import { z } from "zod";

export const createOutfitSchema = z.object({
	name: z.string().min(1, "El nombre es obligatorio"),
	itemIds: z
		.array(z.number().int().positive())
		.min(1, "Debes indicar al menos una prenda")
		.refine((ids) => new Set(ids).size === ids.length, {
			message: "No puede haber prendas duplicadas",
		}),
});
export type CreateOutfitInput = z.infer<typeof createOutfitSchema>;

export const updateOutfitSchema = z
	.object({
		name: z.string().min(1, "El nombre es obligatorio").optional(),
		itemIds: z
			.array(z.number().int().positive())
			.min(1, "Debes indicar al menos una prenda")
			.refine((ids) => new Set(ids).size === ids.length, {
				message: "No puede haber prendas duplicadas",
			})
			.optional(),
	})
	.refine((data) => data.name !== undefined || data.itemIds !== undefined, {
		message: "Debes proporcionar al menos un campo para actualizar",
	});
	export type UpdateOutfitInput = z.infer<typeof updateOutfitSchema>;