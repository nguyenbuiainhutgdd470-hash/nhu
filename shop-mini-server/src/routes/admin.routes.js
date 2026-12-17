import { Router } from "express";

import * as adminController from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema } from "../validators/product.schema.js";
import { userRoleSchema } from "../validators/admin.schema.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

router.get("/stats", adminController.getStats);
router.get("/users", adminController.getUsers);
router.patch(
  "/users/:id/role",
  validate(idParamSchema, "params"),
  validate(userRoleSchema),
  adminController.updateUserRole
);
router.delete(
  "/users/:id",
  validate(idParamSchema, "params"),
  adminController.deleteUser
);

export default router;
