import { z } from "zod";

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const createOrderSchema = z.strictObject({
  productName: z.string().trim().min(1, "Product name is required."),
  quantity: z.number().int().positive("Quantity must be a positive integer."),
  dueDate: z.iso.date().refine((date) => date >= getLocalDateString(), {
    error: "Due date cannot be in the past.",
  }),
});

export const updateOrderStatusSchema = z.strictObject({
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
});

export const orderIdParamsSchema = z.strictObject({
  id: z.string().trim().min(1, "Order ID is required."),
});
