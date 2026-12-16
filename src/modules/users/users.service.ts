import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { AppError } from "../../utils/AppError.js";

export async function uploadAvatar(userId: number, file: Express.Multer.File) {
	if (
	  !env.CLOUDINARY_CLOUD_NAME ||
	  !env.CLOUDINARY_API_KEY ||
	  !env.CLOUDINARY_API_SECRET
	) {
	  console.error("Cloudinary no configurado (upload avatar)");
	  throw new AppError("No se puede subir la imagen en este momento", 500);
	}
  
	cloudinary.config({
	  cloud_name: env.CLOUDINARY_CLOUD_NAME,
	  api_key: env.CLOUDINARY_API_KEY,
	  api_secret: env.CLOUDINARY_API_SECRET,
	});
  
	const result = await new Promise<UploadApiResponse>((resolve, reject) => {
	  const uploadStream = cloudinary.uploader.upload_stream(
		{
		  folder: "lookeo/avatars",
		  public_id: `user_${userId}`,
		  overwrite: true,
		  invalidate: true,
		  resource_type: "image",
		},
		(error, upload) => {
		  if (error) {
			console.error("Error al subir el avatar:", error);
			reject(
			  new AppError(
				"No se ha podido subir la imagen. Inténtalo de nuevo",
				500,
			  ),
			);
			return;
		  }
		  if (!upload) {
			console.error("Upload de avatar sin resultado");
			reject(
			  new AppError(
				"No se ha podido subir la imagen. Inténtalo de nuevo",
				500,
			  ),
			);
			return;
		  }
		  resolve(upload);
		},
	  );
	  uploadStream.end(file.buffer);
	});
  
	return prisma.user.update({
	  where: { id: userId },
	  data: { imageUrl: result.secure_url },
	  select: {
		id: true,
		email: true,
		name: true,
		imageUrl: true,
		createdAt: true,
	  },
	});
  }

export async function createUser(
  email: string,
  name: string,
  passwordHash: string,
) {
  return prisma.user.create({
    data: { email, name, passwordHash },
    select: {
      id: true,
      email: true,
      name: true,
      imageUrl: true,
      createdAt: true,
    },
  });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      imageUrl: true,
      createdAt: true,
    },
  });
}

export async function listUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      imageUrl: true,
      createdAt: true,
    },
    orderBy: { id: "asc" },
  });
}

export async function updateUser(
  id: number,
  data: { name?: string; email?: string; imageUrl?: string },
) {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      imageUrl: true,
      createdAt: true,
    },
  });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id } });
}
