import { prisma } from '../../config/db.js';
import bcrypt from 'bcrypt';
import { env } from '../../config/env.js';
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { AppError } from "../../utils/AppError.js";

export async function uploadAvatar(
  userId: number,
  file: Express.Multer.File,
) {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new AppError("Cloudinary no está configurado", 500);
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
          reject(error);
          return;
        }
        if (!upload) {
          reject(new Error("Cloudinary no devolvió una imagen"));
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

export async function createUser(email: string, name: string, passwordHash: string) {
  return prisma.user.create({ 
    data: { email, name, passwordHash }, 
    select: { id: true, email: true, name: true, imageUrl: true, createdAt: true } 
  });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: number) {
  return prisma.user.findUnique({ 
    where: { id },
    select: { id: true, email: true, name: true, imageUrl: true, createdAt: true }
  });
}

export async function listUsers() {
  return prisma.user.findMany({ 
    select: { id: true, email: true, name: true, imageUrl: true, createdAt: true },
    orderBy: { id: 'asc' }
  });
}

export async function updateUser(id: number, data: { name?: string; email?: string; imageUrl?: string }) {
  return prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, imageUrl: true, createdAt: true }
  });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id } });
}

// export async function updateProfile(userId: number, data: { name?: string; email?: string }) {
//   return prisma.user.update({
//     where: { id: userId },
//     data,
//     select: { id: true, email: true, name: true, createdAt: true }
//   });
// }

// export async function changePassword(userId: number, currentPassword: string, newPassword: string) {
//   const user = await prisma.user.findUnique({ where: { id: userId } });
  
//   if (!user) {
//     throw new Error('Usuario no encontrado');
//   }
  
//   const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
  
//   if (!isValid) {
//     throw new Error('Contraseña actual incorrecta');
//   }
  
//   const newHash = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);
  
//   await prisma.user.update({
//     where: { id: userId },
//     data: { passwordHash: newHash }
//   });
  
//   return { message: 'Contraseña actualizada correctamente' };
// }
