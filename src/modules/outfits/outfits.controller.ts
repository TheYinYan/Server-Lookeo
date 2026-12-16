import type { Request, Response, NextFunction } from "express";
import { getUserId } from "../../utils/getUserId.js";
import { getIdFromParams } from "../../utils/getIdFromParams.js";
import {
  createOutfitSchema,
  updateOutfitSchema,
  createOutfitDetailsSchema,
  updateOutfitDetailsSchema,
} from "./outfits.schema.js";
import {
  createOutfit,
  createOutfitWithImage,
  listOutfits,
  findOutfitById,
  updateOutfit,
  updateOutfitWithImage,
  deleteOutfit,
} from "./outfits.service.js";

export async function createOutfitCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);

    if (req.is("multipart/form-data")) {
      let data: unknown;
      try {
        if (typeof req.body.data !== "string") {
          console.error("Create outfit multipart: falta body.data (string JSON)");
          return res.status(400).json({ error: "Faltan los datos del outfit" });
        }
        data = JSON.parse(req.body.data);
      } catch {
        console.error("Create outfit multipart: body.data no es JSON válido");
        return res
          .status(400)
          .json({ error: "Los datos del outfit no son válidos" });
      }

      const result = createOutfitDetailsSchema.safeParse(data);
      if (!result.success) {
        console.error("Create outfit multipart: validación Zod", result.error.issues);
        return res.status(400).json({ error: result.error.issues });
      }

      const outfit = await createOutfitWithImage(userId, result.data, req.file);
      return res.status(201).json(outfit);
    }

    const result = createOutfitSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.issues });
    }
    const outfit = await createOutfit(userId, result.data);
    res.status(201).json(outfit);
  } catch (error: unknown) {
    next(error);
  }
}

export async function listOutfitsCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const outfits = await listOutfits(userId);
    res.json(outfits);
  } catch (error: unknown) {
    next(error);
  }
}

export async function getOutfitCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const outfitId = getIdFromParams(req);
    const outfit = await findOutfitById(outfitId, userId);
    res.json(outfit);
  } catch (error: unknown) {
    next(error);
  }
}

export async function updateOutfitCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const outfitId = getIdFromParams(req);

    if (req.is("multipart/form-data")) {
      let data: unknown = {};

      if (req.body.data !== undefined) {
        try {
          if (typeof req.body.data !== "string") {
            console.error("Update outfit multipart: body.data no es string");
            return res
              .status(400)
              .json({ error: "Los datos del outfit no son válidos" });
          }
          data = JSON.parse(req.body.data);
        } catch {
          console.error("Update outfit multipart: body.data no es JSON válido");
          return res
            .status(400)
            .json({ error: "Los datos del outfit no son válidos" });
        }
      }

      const result = updateOutfitDetailsSchema.safeParse(data);
      if (!result.success) {
        console.error("Update outfit multipart: validación Zod", result.error.issues);
        return res.status(400).json({ error: result.error.issues });
      }

      if (Object.keys(result.data).length === 0 && !req.file) {
        console.error("Update outfit multipart: sin campos ni imagen");
        return res
          .status(400)
          .json({ error: "Debes indicar qué quieres actualizar" });
      }

      const outfit = req.file
        ? await updateOutfitWithImage(outfitId, userId, result.data, req.file)
        : await updateOutfit(outfitId, userId, result.data);

      return res.json(outfit);
    }

    const result = updateOutfitSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.issues });
    }
    const outfit = await updateOutfit(outfitId, userId, result.data);
    res.json(outfit);
  } catch (error: unknown) {
    next(error);
  }
}

export async function deleteOutfitCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = getUserId(req);
    const outfitId = getIdFromParams(req);
    await deleteOutfit(outfitId, userId);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
}