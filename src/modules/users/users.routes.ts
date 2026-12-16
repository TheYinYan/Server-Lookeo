import { Router } from "express";
import multer from "multer";
import * as usersController from "./users.controller.js";
import { authenticate } from "../../middlewares/auth.js";

const router = Router();

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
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

router.post("/avatar", authenticate, avatarUpload.single("avatar"), usersController.uploadAvatarCtrl);
router.get("/", usersController.listUsersCtrl);
router.get("/:id", usersController.getUserCtrl);
router.put("/:id", authenticate, usersController.updateUserCtrl);
router.delete("/:id", authenticate, usersController.deleteUserCtrl);

export default router;