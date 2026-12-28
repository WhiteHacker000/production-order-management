import { prisma, disconnectDatabase } from "../src/config/database.js";
import { additionalProductionOrders } from "./data/production-orders.js";

const originalProductionOrders = [
  {
    orderId: "PO-2026-001",
    productName: "Precision Gear Assembly",
    quantity: 240,
    status: "IN_PROGRESS",
    dueDate: new Date("2026-12-28T00:00:00.000Z"),
    createdAt: new Date("2026-12-01T00:00:00.000Z"),
  },
  {
    orderId: "PO-2026-002",
    productName: "Hydraulic Valve Unit",
    quantity: 120,
    status: "PENDING",
    dueDate: new Date("2026-12-30T00:00:00.000Z"),
    createdAt: new Date("2026-12-10T00:00:00.000Z"),
  },
  {
    orderId: "PO-2026-003",
    productName: "Steel Bearing Housing",
    quantity: 480,
    status: "COMPLETED",
    dueDate: new Date("2026-12-20T00:00:00.000Z"),
    createdAt: new Date("2026-12-01T00:00:00.000Z"),
  },
  {
    orderId: "PO-2026-004",
    productName: "Control Panel Enclosure",
    quantity: 85,
    status: "PENDING",
    dueDate: new Date("2027-01-05T00:00:00.000Z"),
    createdAt: new Date("2026-12-15T00:00:00.000Z"),
  },
  {
    orderId: "PO-2026-005",
    productName: "Drive Shaft Kit",
    quantity: 160,
    status: "IN_PROGRESS",
    dueDate: new Date("2027-01-08T00:00:00.000Z"),
    createdAt: new Date("2026-12-14T00:00:00.000Z"),
  },
  {
    orderId: "PO-2026-006",
    productName: "Motor Mount Bracket",
    quantity: 320,
    status: "COMPLETED",
    dueDate: new Date("2026-12-18T00:00:00.000Z"),
    createdAt: new Date("2026-11-30T00:00:00.000Z"),
  },
];

const productionOrders = [
  ...originalProductionOrders,
  ...additionalProductionOrders,
];

async function seed() {
  try {
    await prisma.$transaction(
      productionOrders.map((order) =>
        prisma.productionOrder.upsert({
          where: { orderId: order.orderId },
          create: order,
          update: {
            productName: order.productName,
            quantity: order.quantity,
            status: order.status,
            dueDate: order.dueDate,
            ...(order.createdAt ? { createdAt: order.createdAt } : {}),
          },
        }),
      ),
    );

    const count = await prisma.productionOrder.count();
    console.log(`Seed completed: ${count} production orders in the database.`);
  } catch (error) {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

await seed();
