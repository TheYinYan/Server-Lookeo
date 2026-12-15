import { Router } from "express";
import multer from "multer";
import * as outfitsController from "./outfits.controller.js";
import { authenticate } from "../../middlewares/auth.js";

const router = Router();

const outfitImageUpload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 10 * 1024 * 1024 },
	fileFilter: (_req, file, callback) => {
		const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
		if (allowedTypes.includes(file.mimetype)) {
			callback(null, true);
			return;
		}
		callback(new Error("Sólo se permiten imágenes JPEG, PNG O WEBP"));
	},
});

router.use(authenticate);

router.post("/", outfitImageUpload.single("image"), outfitsController.createOutfitCtrl);
router.get("/", outfitsController.listOutfitsCtrl);
router.get("/:id", outfitsController.getOutfitCtrl);
router.put("/:id", outfitImageUpload.single("image"), outfitsController.updateOutfitCtrl);
router.delete("/:id", outfitsController.deleteOutfitCtrl);

export default router;