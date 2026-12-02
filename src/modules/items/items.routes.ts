import { Router } from "express";
import multer from "multer";
import * as itemsController from "./items.controller.js";
import { authenticate } from "../../middlewares/auth.js";

const router = Router();

const itemImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new Error("Solo se permiten imágenes JPEG, PNG o WEBP"));
  },
});

router.use(authenticate);

router.post("/upload-images",itemImageUpload.array("images", 5),itemsController.uploadItemImagesCtrl);
router.post("/",itemImageUpload.array("images", 5),itemsController.createItemCtrl);
router.get("/", itemsController.listItemsCtrl);
router.get("/:id", itemsController.getItemCtrl);
router.put("/:id", itemImageUpload.array("images", 5), itemsController.updateItemCtrl);
router.delete("/:id", itemsController.deleteItemCtrl);

export default router;
