import { Router } from "express";
import * as outfitsController from "./outfits.controller.js";
import { authenticate } from "../../middlewares/auth.js";

const router = Router();

router.use(authenticate);

router.post("/", outfitsController.createOutfitCtrl);
router.get("/", outfitsController.listOutfitsCtrl);
router.get("/:id", outfitsController.getOutfitCtrl);
router.put("/:id", outfitsController.updateOutfitCtrl);
router.delete("/:id", outfitsController.deleteOutfitCtrl);

export default router;