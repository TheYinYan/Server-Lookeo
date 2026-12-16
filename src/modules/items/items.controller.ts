import type { Request, Response, NextFunction } from "express";
import { getUserId } from "../../utils/getUserId.js";
import { getIdFromParams } from "../../utils/getIdFromParams.js";
import {
  createItemDetailsSchema,
  createItemSchema,
  updateItemDetailsSchema,
  updateItemSchema,
} from "./items.schema.js";
import {
  createItem,
  listItems,
  findItemById,
  updateItem,
  deleteItem,
  uploadItemImages,
  createItemWithImages,
  updateItemWithImages,
} from "./items.service.js";

export async function uploadItemImagesCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);

    if (!req.files || req.files.length === 0) {
      console.error("Upload item images: no se enviaron archivos");
      return res
        .status(400)
        .json({ error: "Debes añadir al menos una imagen" });
    }

    const files = Array.isArray(req.files)
      ? req.files
      : Object.values(req.files).flat();
    const images = await uploadItemImages(userId, files);
    res.status(201).json({ images });
  } catch (error: unknown) {
    next(error);
  }
}

export async function createItemCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);

    if (req.is("multipart/form-data")) {
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        console.error("Create item multipart: sin imágenes");
        return res
          .status(400)
          .json({ error: "Debes añadir al menos una imagen" });
      }

      let data: unknown;
      try {
        if (typeof req.body.data !== "string") {
          console.error("Create item multipart: falta body.data (string JSON)");
          return res.status(400).json({ error: "Faltan los datos de la prenda" });
        }
        data = JSON.parse(req.body.data);
      } catch {
        console.error("Create item multipart: body.data no es JSON válido");
        return res
          .status(400)
          .json({ error: "Los datos de la prenda no son válidos" });
      }

      const result = createItemDetailsSchema.safeParse(data);
      if (!result.success) {
        console.error("Create item multipart: validación Zod", result.error.issues);
        return res.status(400).json({ error: result.error.issues });
      }

      const item = await createItemWithImages(userId, result.data, files);
      return res.status(201).json(item);
    }

    const result = createItemSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.issues });
    }
    const item = await createItem(userId, result.data);
    res.status(201).json(item);
  } catch (error: unknown) {
    next(error);
  }
}

export async function listItemsCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const items = await listItems(userId);
    res.json(items);
  } catch (error: unknown) {
    next(error);
  }
}

export async function getItemCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const itemId = getIdFromParams(req);
    const item = await findItemById(itemId, userId);
    res.json(item);
  } catch (error: unknown) {
    next(error);
  }
}

export async function updateItemCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const itemId = getIdFromParams(req);

    if (req.is("multipart/form-data")) {
      const files = Array.isArray(req.files) ? req.files : [];
      let data: unknown = {};

      if (req.body.data !== undefined) {
        try {
          if (typeof req.body.data !== "string") {
            console.error("Update item multipart: body.data no es string");
            return res
              .status(400)
              .json({ error: "Los datos de la prenda no son válidos" });
          }
          data = JSON.parse(req.body.data);
        } catch {
          console.error("Update item multipart: body.data no es JSON válido");
          return res
            .status(400)
            .json({ error: "Los datos de la prenda no son válidos" });
        }
      }

      const result = updateItemDetailsSchema.safeParse(data);
      if (!result.success) {
        console.error("Update item multipart: validación Zod", result.error.issues);
        return res.status(400).json({ error: result.error.issues });
      }
      if (Object.keys(result.data).length === 0 && files.length === 0) {
        console.error("Update item multipart: sin campos ni imágenes");
        return res
          .status(400)
          .json({ error: "Debes indicar qué quieres actualizar" });
      }

      const item =
        files.length > 0
          ? await updateItemWithImages(itemId, userId, result.data, files)
          : await updateItem(itemId, userId, result.data);
      return res.json(item);
    }

    const result = updateItemSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.issues });
    }

    const item = await updateItem(itemId, userId, result.data);
    res.json(item);
  } catch (error: unknown) {
    next(error);
  }
}

export async function deleteItemCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const itemId = getIdFromParams(req);
    await deleteItem(itemId, userId);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
}