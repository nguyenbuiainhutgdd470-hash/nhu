import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import multer from "multer";

import { HttpError } from "../utils/HttpError.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const uploadsDir = fileURLToPath(
  new URL("../../public/uploads/", import.meta.url)
);

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadsDir),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeName = path
      .basename(file.originalname, extension)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 60);
    callback(null, `${Date.now()}-${safeName}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new HttpError(400, "Chỉ được tải lên tệp hình ảnh"));
      return;
    }
    callback(null, true);
  }
});

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  upload.single("image"),
  (req, res) => {
  if (!req.file) {
    throw new HttpError(400, "Chưa chọn tệp hình ảnh");
  }

    res.status(201).json({
      image: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
    });
  }
);

export default router;
