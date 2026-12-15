import { prisma } from "../../config/db.js";
import { Prisma } from "@prisma/client";
import { AppError } from "../../utils/AppError.js";
import { env } from "../../config/env.js";
import { v2 as cloudinary, type UploadApiResponse } from  "cloudinary";
import type { 
	CreateOutfitInput, 
	UpdateOutfitInput,
	CreateOutfitDetailsInput,
	UpdateOutfitDetailsInput,
} from "./outfits.schema.js";

const DEFAULT_OUTFIT_IMAGE =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500";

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
	description: true,
	season: true,
	style: true,
	favorite: true,
	imageUrl: true,
	createdAt: true,
	items: {
		orderBy: { position: "asc" as const },
		select: outfitItemSelect,
	},
};

const REQUIRED_OUTFIT_CATEGORIES = [
	"Parte superior", "Parte inferior", "Calzado",
] as const;

const OPTIONAL_OUTFIT_CATEGORIES = ["Complementos"] as const;

const ALLOWED_OUTFIT_CATEGORIES = [
	...REQUIRED_OUTFIT_CATEGORIES,
	...OPTIONAL_OUTFIT_CATEGORIES
] as const;

async function assertOutfitComposition(userId: number, itemIds: number[]) {
	const items = await prisma.item.findMany({
		where: { userId, id: { in: itemIds } },
		select: { id: true, category: true },
	});

	if (items.length != itemIds.length) {
		throw new AppError(
			"Una o más prendas no existen o no pertenecen al usuario",
			400,
		);
	}

	const counts = new Map<string, number>();
	for (const item of items) {
		counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
	}

	for (const category of counts.keys()) {
		if (
			!ALLOWED_OUTFIT_CATEGORIES.includes(
				category as (typeof ALLOWED_OUTFIT_CATEGORIES)[number],
			)
		) {
			throw new AppError(
				`Categoría de prenda no válida en el outfit: ${category}`,
				400,
			);
		}
	}

	for (const category of REQUIRED_OUTFIT_CATEGORIES) {
		const count = counts.get(category) ?? 0;
		if (count !== 1) {
			throw new AppError(
				"El outfit debe incluir exactamente una prenda de Parte superior, Parte inferior y Calzado",
				400,
			);
		}
	}

	const complements = counts.get("Complementos") ?? 0;
	if (complements > 1) {
		throw new AppError(
			"No puedes repetir la categoría Complementos en un outfit",
			400,
		);
	}
}

function mapOutfit(outfit: {
	id: number;
	name: string;
	description: string | null;
	season: string[];
	style: string[];
	favorite: boolean;
	imageUrl: string | null;
	createdAt: Date;
	items: Array<{ position: number; item: Record<string, unknown> }>;
}) {
	return {
		id: outfit.id,
		name: outfit.name,
		description: outfit.description,
		season: outfit.season,
		style: outfit.style,
		favorite: outfit.favorite,
		imageUrl: outfit.imageUrl,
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
	await assertOutfitComposition(userId, data.itemIds);

	try {
		const outfit = await prisma.outfit.create({
			data: {
				name: data.name,
				description: data.description,
				season: data.season,
				style: data.style,
				favorite: data.favorite,
				imageUrl: data.imageUrl ?? DEFAULT_OUTFIT_IMAGE,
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

export async function uploadOutfitImage(
	userId: number,
	file: Express.Multer.File,
  ) {
	if (
	  !env.CLOUDINARY_CLOUD_NAME ||
	  !env.CLOUDINARY_API_KEY ||
	  !env.CLOUDINARY_API_SECRET
	) {
	  console.error("Cloudinary no configurado (upload outfit)");
	  throw new AppError("No se puede subir la imagen en este momento", 500);
	}
  
	cloudinary.config({
	  cloud_name: env.CLOUDINARY_CLOUD_NAME,
	  api_key: env.CLOUDINARY_API_KEY,
	  api_secret: env.CLOUDINARY_API_SECRET,
	});
  
	const upload = await new Promise<UploadApiResponse>((resolve, reject) => {
	  const uploadStream = cloudinary.uploader.upload_stream(
		{
		  folder: `lookeo/outfits/user_${userId}`,
		  resource_type: "image",
		},
		(error, result) => {
		  if (error) {
			console.error("Error al subir imagen del outfit:", error);
			reject(
			  new AppError(
				"No se ha podido subir la imagen. Inténtalo de nuevo",
				500,
			  ),
			);
			return;
		  }
		  if (!result) {
			console.error("Upload de outfit sin resultado");
			reject(
			  new AppError(
				"No se ha podido subir la imagen. Inténtalo de nuevo",
				500,
			  ),
			);
			return;
		  }
		  resolve(result);
		},
	  );
	  uploadStream.end(file.buffer);
	});
  
	return { publicId: upload.public_id, secureUrl: upload.secure_url };
  }

export async function updateOutfit(
	id: number,
	userId: number,
	data: UpdateOutfitInput,
) {
	await findOutfitById(id, userId);

	if (data.itemIds) {
		await assertOutfitComposition(userId, data.itemIds);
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
					...(data.description !== undefined ? { description: data.description } : {}),
					...(data.season !== undefined ? { season: data.season } : {}),
					...(data.style !== undefined ? { style: data.style } : {}),
					...(data.favorite !== undefined ? { favorite: data.favorite } : {}),
					...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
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

export async function createOutfitWithImage(
	userId: number,
	data: CreateOutfitDetailsInput,
	file?: Express.Multer.File,
) {
	const imageUrl = file
		? (await uploadOutfitImage(userId, file)).secureUrl
		: undefined;

	return createOutfit(userId, { ...data, imageUrl });
}

export async function updateOutfitWithImage(
	id: number,
	userId: number,
	data: UpdateOutfitDetailsInput,
	file: Express.Multer.File,
) {
	const { secureUrl } = await uploadOutfitImage(userId, file);
	return updateOutfit(id, userId, { ...data, imageUrl: secureUrl });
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

