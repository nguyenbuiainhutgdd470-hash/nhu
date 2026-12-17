import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  optionalAuth,
  requireAuth,
  requireRole
} from "../middlewares/auth.js";
import { idParamSchema } from "../validators/product.schema.js";
import {
  orderQuerySchema,
  orderSchema,
  orderStatusSchema
} from "../validators/order.schema.js";

const router = Router();

router.post(
  "/",
  optionalAuth,
  validate(orderSchema),
  orderController.create
);

router.get(
  "/my",
  requireAuth,
  orderController.getMine
);

router.get(
  "/:id",
  optionalAuth,
  validate(idParamSchema, "params"),
  orderController.getById
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("admin"),
  validate(idParamSchema, "params"),
  validate(orderStatusSchema),
  orderController.updateStatus
);

router.get(
  "/",
  requireAuth,
  requireRole("admin"),
  validate(orderQuerySchema, "query"),
  orderController.getAll
);

export default router;
