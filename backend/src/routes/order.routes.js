import { Router } from "express";
import {
  createOrder,
  getOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import validate from "../middleware/validate.middleware.js";
import {
  createOrderSchema,
  orderIdParamsSchema,
  updateOrderStatusSchema,
} from "../validators/order.validator.js";

const router = Router();

router.get("/", getOrders);
router.post("/", validate(createOrderSchema, "body"), createOrder);
router.patch(
  "/:id",
  validate(orderIdParamsSchema, "params"),
  validate(updateOrderStatusSchema, "body"),
  updateOrderStatus,
);

export default router;
