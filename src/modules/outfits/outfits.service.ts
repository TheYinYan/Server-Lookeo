import { prisma } from "../../config/db.js";
import { Prisma } from "@prisma/client";
import { AppError } from "../../utils/AppError.js";
import type { CreateOutfitInput, UpdateOutfitInput } from "./outfits.schema.js";

const outfitItemSelect = {
	position: true,
	item: {
		select: {
			id: true,
			type: true,
			category: true,
			color: true,
			season: true,
			style: true,
			imgUrl: true,
			favorite: true,
			notes: true,
		},
	},
} as const;

const outfitSelect = {
	id: true,
	name: true,
	createdAt: true,
	items: {
		orderBy: { position: "asc" as const },
		select: outfitItemSelect,
	},
};

async function assertItemsBelongToUser(userId: number, itemIds: number[]) {
	const count = await prisma.item.count({
		where: { userId, id: { in: itemIds } },
	});
	if (count !== itemIds.length) {
		throw new AppError(
			"Una o más prendas no existen o no pertenecen al usuario",
			400,
		);
	}
}

function mapOutfit(outfit: {
	id: number;
	name: string;
	createdAt: Date;
	items: Array<{ position: number; item: Record<string, unknown> }>;
}) {
	return {
		id: outfit.id,
		name: outfit.name,
		createdAt: outfit.createdAt,
		items: outfit.items.map((row) => ({
			...row.item,
			position: row.position,
		})),
	};
}

export async function listOutfits(userId: number) {
	const outfits = await prisma.outfit.findMany({
		where: { userId },
		select: outfitSelect,
		orderBy: { id: "asc"},
	});
	return outfits.map(mapOutfit);
}

export async function findOutfitById(id: number, userId: number) {
	const outfit = await prisma.outfit.findFirst({
		where: { id, userId },
		select: outfitSelect,
	});
	if (!outfit) {
		throw new AppError("Outfit no encontrado", 404);
	}
	return mapOutfit(outfit);
}

export async function createOutfit(userId: number, data: CreateOutfitInput) {
	await assertItemsBelongToUser(userId, data.itemIds);

	try {
		const outfit = await prisma.outfit.create({
			data: {
				name: data.name,
				userId,
				items: {
					create: data.itemIds.map((itemId, index) => ({
						itemId,
						position: index,
					})),
				},
			},
			select: outfitSelect,
		});
		return mapOutfit(outfit);
	} catch (error: unknown) {
		if (error instanceof Prisma.PrismaClientKnownRequestError) {
			if (error.code === "P2003") {
				throw new AppError("No se ha podido crear el outfit", 409);
			}
		}
		throw error;
	}
}

export async function updateOutfit(
	id: number,
	userId: number,
	data: UpdateOutfitInput,
) {
	await findOutfitById(id, userId);

	if (data.itemIds) {
		await assertItemsBelongToUser(userId, data.itemIds);
	}

	try {
		const outfit = await prisma.$transaction(async (tx) => {
			if (data.itemIds) {
				await tx.outfitItem.deleteMany({ where: { outfitId: id } });
				await tx.outfitItem.createMany({
					data: data.itemIds.map((itemId, index) => ({
						outfitId: id,
						itemId,
						position: index,
					})),
				});
			}

			return tx.outfit.update({
				where: { id },
				data: {
					...(data.name !== undefined ? { name: data.name } : {}),
				},
				select: outfitSelect,
			});
		});

		return mapOutfit(outfit);
	} catch (error: unknown) {
		if (error instanceof Prisma.PrismaClientKnownRequestError) {
			if (error.code === "P2025") {
				throw new AppError("Outfit no encontrado", 404);
			}
		}
		throw error;
	}	
}

export async function deleteOutfit(id: number, userId: number) {
	await findOutfitById(id, userId);

	try {
		await prisma.outfit.delete({ where: { id } });
	} catch (error: unknown) {
		if (error instanceof Prisma.PrismaClientKnownRequestError) {
			if (error.code === "P2025") {
				throw new AppError("Outfit no encontrado", 404);
			}
		}
		throw error;
	}
}