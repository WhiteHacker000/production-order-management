import { randomUUID } from "node:crypto";
import { Prisma } from "../generated/prisma/client.ts";
import { prisma } from "../config/database.js";

const generatedIdAttempts = 3;
const allowedStatusTransitions = {
  PENDING: new Set(["IN_PROGRESS"]),
  IN_PROGRESS: new Set(["COMPLETED"]),
  COMPLETED: new Set(),
};

function toApiOrder(order) {
  return {
    id: order.orderId,
    productName: order.productName,
    quantity: order.quantity,
    status: order.status,
    dueDate: order.dueDate.toISOString().slice(0, 10),
    createdAt: order.createdAt.toISOString(),
  };
}

function isPrismaErrorCode(error, code) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === code
  );
}

function createServiceError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function getOrders() {
  const orders = await prisma.productionOrder.findMany({
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
  });
  return orders.map(toApiOrder);
}

export async function createOrder({ productName, quantity, dueDate }) {
  for (let attempt = 0; attempt < generatedIdAttempts; attempt += 1) {
    const year = new Date().getFullYear();
    const orderId = `PO-${year}-${randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;

    try {
      const order = await prisma.productionOrder.create({
        data: {
          orderId,
          productName,
          quantity,
          status: "PENDING",
          dueDate: new Date(`${dueDate}T00:00:00.000Z`),
        },
      });
      return toApiOrder(order);
    } catch (error) {
      if (!isPrismaErrorCode(error, "P2002")) {
        throw error;
      }
      if (attempt === generatedIdAttempts - 1) {
        throw createServiceError(
          "Unable to generate a unique production order ID. Please retry.",
          409,
        );
      }
    }
  }

  throw createServiceError(
    "Unable to generate a unique production order ID. Please retry.",
    409,
  );
}

export async function updateOrderStatus(id, status) {
  const current = await prisma.productionOrder.findUnique({ where: { orderId: id } });
  if (!current) throw createServiceError(`Production order '${id}' was not found.`, 404);
  if (current.status === status) return toApiOrder(current);
  if (!allowedStatusTransitions[current.status]?.has(status)) {
    throw createServiceError(
      `Status cannot transition from '${current.status}' to '${status}'.`,
      409,
    );
  }

  const changed = await prisma.productionOrder.updateMany({
    where: { orderId: id, status: current.status },
    data: { status },
  });
  if (changed.count !== 1) {
    const latest = await prisma.productionOrder.findUnique({ where: { orderId: id } });
    if (!latest) throw createServiceError(`Production order '${id}' was not found.`, 404);
    if (latest.status === status) return toApiOrder(latest);
    throw createServiceError(
      `Status cannot transition from '${latest.status}' to '${status}'.`,
      409,
    );
  }
  const updated = await prisma.productionOrder.findUnique({ where: { orderId: id } });
  return toApiOrder(updated);
}
