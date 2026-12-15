import { prisma } from "../../config/db.js";
import { Prisma } from "@prisma/client";
import { AppError } from "../../utils/AppError.js";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { env } from "../../config/env.js";
import type {
  CreateItemDetailsInput,
  CreateItemInput,
  UpdateItemDetailsInput,
  UpdateItemInput,
} from "./items.schema.js";

export async function uploadItemImages(
	userId: number,
	files: Express.Multer.File[],
  ) {
	if (
		!env.CLOUDINARY_CLOUD_NAME ||
		!env.CLOUDINARY_API_KEY ||
		!env.CLOUDINARY_API_SECRET
	) {
		console.error("Cloudinary no configurado (upload item)");
		throw new AppError("No se puede subir la imagen en este momento", 500);
	}
  
	cloudinary.config({
		cloud_name: env.CLOUDINARY_CLOUD_NAME,
		api_key: env.CLOUDINARY_API_KEY,
		api_secret: env.CLOUDINARY_API_SECRET,
	});
  
	const uploads = await Promise.all(
	  files.map(
		(file) =>
			new Promise<UploadApiResponse>((resolve, reject) => {
			const uploadStream = cloudinary.uploader.upload_stream(
			  {
				folder: `lookeo/items/user_${userId}`,
				resource_type: "image",
			  },
			  (error, result) => {
				if (error) {
				  console.error("Error al subir imagen de la prenda:", error);
				  reject(
					new AppError(
					  "No se ha podido subir la imagen. Inténtalo de nuevo",
					  500,
					),
				  );
				  return;
				}
				if (!result) {
				  console.error("Upload de prenda sin resultado");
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
		  }),
	  ),
	);
  
	return uploads.map((upload) => ({
	  publicId: upload.public_id,
	  secureUrl: upload.secure_url,
	}));
}

export async function createItem(userId: number, data: CreateItemInput) {
  try {
    return await prisma.item.create({
      data: { userId, ...data },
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
    });
  } catch (error: any) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        throw new AppError("No se ha podido asociar la prenda al usuario", 409);
      }
      throw error;
    }
    throw error;
  }
}

export async function createItemWithImages(
  userId: number,
  data: CreateItemDetailsInput,
  files: Express.Multer.File[],
) {
  const images = await uploadItemImages(userId, files);
  return createItem(userId, {
    ...data,
    imgUrl: images.map((image) => image.secureUrl),
  });
}

export async function findItemById(id: number, userId: number) {
  const item = await prisma.item.findUnique({
    where: { id, userId },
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
  });

  if (!item) {
    throw new AppError("Prenda no encontrada", 404);
  }

  return item;
}

export async function listItems(userId: number) {
  return await prisma.item.findMany({
    where: { userId },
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
    orderBy: { id: "asc" },
  });
}

export async function updateItem(
  id: number,
  userId: number,
  data: UpdateItemInput,
) {
  try {
    return await prisma.item.update({
      where: { id, userId },
      data,
      select: {
        id: true,
        type: true,
        category: true,
        color: true,
        season: true,
        style: true,
        imgUrl: true,
        notes: true,
        favorite: true,
        createdAt: true,
      },
    });
  } catch (error: any) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new AppError("Prenda no encontrada", 404);
      }
      throw error;
    }
    throw error;
  }
}

export async function updateItemWithImages(
  id: number,
  userId: number,
  data: UpdateItemDetailsInput,
  files: Express.Multer.File[],
) {
  const images = await uploadItemImages(userId, files);
  return updateItem(id, userId, {
    ...data,
    imgUrl: images.map((image) => image.secureUrl),
  });
}

export async function deleteItem(id: number, userId: number) {
  try {
    return await prisma.item.delete({ where: { id, userId } });
  } catch (error: any) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new AppError("Prenda no encontrada", 404);
      }
      throw error;
    }
    throw error;
  }
}
