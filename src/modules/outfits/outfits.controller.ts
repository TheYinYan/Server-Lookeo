import type { Request, Response, NextFunction } from "express";
import { getUserId } from "../../utils/getUserId.js";
import { getIdFromParams } from "../../utils/getIdFromParams.js";
import { createOutfitSchema, updateOutfitSchema } from "./outfits.schema.js";
import {
	createOutfit,
	listOutfits,
	findOutfitById,
	updateOutfit,
	deleteOutfit,
} from "./outfits.service.js";

export async function createOutfitCtrl(
	req: Request,
	res: Response, 
	next: NextFunction,
) {
	try {
		const userId = getUserId(req);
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