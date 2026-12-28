import { randomUUID } from "node:crypto";
import { Prisma } from "../generated/prisma/client.ts";
import { prisma } from "../config/database.js";

const generatedIdAttempts = 3;

function toApiOrder(order) {
  return {
    id: order.orderId,
    productName: order.productName,
    quantity: order.quantity,
    status: order.status,
    dueDate: order.dueDate.toISOString().slice(0, 10),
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
  try {
    const order = await prisma.productionOrder.update({
      where: { orderId: id },
      data: { status },
    });
    return toApiOrder(order);
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      throw createServiceError(`Production order '${id}' was not found.`, 404);
    }
    if (isPrismaErrorCode(error, "P2002")) {
      throw createServiceError(
        "A production order with the requested identifier already exists.",
        409,
      );
    }
    throw error;
  }
}
