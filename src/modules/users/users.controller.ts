import type { Request, Response, NextFunction } from "express";
import {
  listUsers,
  findUserById,
  updateUser,
  deleteUser,
  uploadAvatar,
} from "./users.service.js";
import { updateUserSchema } from "./users.schema.js";
import { getUserId } from "../../utils/getUserId.js";

export async function uploadAvatarCtrl( req: Request, res: Response, next: NextFunction,) {
  try {
    const userId = getUserId(req);

    if (!req.file) {
      return res.status(400).json({ error: "Debes proporcionar una imagen" });
    }

    const user = await uploadAvatar(userId, req.file);
    res.status(200).json(user);
  } catch (error: unknown) {
    next(error);
  }
}

export async function listUsersCtrl(_req: Request, res: Response) {
  try {
    const users = await listUsers();
    res.json(users);
  } catch (error: any) {
    console.error("Error al obtener los usuarios: ", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
}

export async function getUserCtrl(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    const user = await findUserById(id);
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateUserCtrl(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }

    const result = updateUserSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.issues });
    }

    const user = await updateUser(id, result.data);
    res.json(user);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ message: "El email ya está en uso" });
    }
    res.status(500).json({ message: error.message });
  }
}

export async function deleteUserCtrl(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "ID inválido" });
    }
    await deleteUser(id);
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.status(500).json({ message: error.message });
  }
}

// export async function updateProfileCtrl(req: Request, res: Response) {
//   try {
//     if (!req.user) {
//       return res.status(401).json({ message: 'No autorizado' });
//     }

//     const user = await updateProfile(req.user.sub, req.body);
//     res.json(user);
//   } catch (error: any) {
//     if (error.code === 'P2002') {
//       return res.status(409).json({ message: 'El email ya está en uso' });
//     }
//     res.status(500).json({ message: error.message });
//   }
// }

// export async function changePasswordCtrl(req: Request, res: Response) {
//   try {
//     if (!req.user) {
//       return res.status(401).json({ message: 'No autorizado' });
//     }

//     const { currentPassword, newPassword } = req.body;
//     const result = await changePassword(req.user.sub, currentPassword, newPassword);
//     res.json(result);
//   } catch (error: any) {
//     if (error.message === 'Contraseña actual incorrecta') {
//       return res.status(400).json({ message: error.message });
//     }
//     res.status(500).json({ message: error.message });
//   }
// }
