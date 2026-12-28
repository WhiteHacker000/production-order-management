import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
import { disconnectDatabase, prisma } from "../src/config/database.js";

const suiteToken = randomUUID();
const productPrefix = `Jest API test ${suiteToken}`;
const apiProductNames = new Set();
const createdOrderIds = new Set();
const fixtureOrderIds = new Set();

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function postTestOrder(label) {
  const productName = `${productPrefix} ${label} ${randomUUID()}`;
  const dueDate = dateOffset(14);
  apiProductNames.add(productName);

  const response = await request(app).post("/api/orders").send({
    productName,
    quantity: 12,
    dueDate,
  });

  if (typeof response.body?.order?.id === "string") {
    createdOrderIds.add(response.body.order.id);
  }

  return { response, productName, dueDate };
}

async function createFixtureOrder({ orderId, productName, dueDate }) {
  await prisma.productionOrder.create({
    data: {
      orderId,
      productName,
      quantity: 25,
      status: "PENDING",
      dueDate: new Date(`${dueDate}T00:00:00.000Z`),
    },
  });
  fixtureOrderIds.add(orderId);
}

describe("Production Order API", () => {
  let fixtureOrderId;
  let fixtureProductName;
  let fixtureDueDate;
  const earlierSortOrderId = `TEST-SORT-${suiteToken}-EARLY`;
  const laterSortOrderId = `TEST-SORT-${suiteToken}-LATE`;

  beforeAll(async () => {
    fixtureOrderId = `TEST-${suiteToken}`;
    fixtureProductName = `${productPrefix} GET fixture`;
    fixtureDueDate = dateOffset(30);

    await createFixtureOrder({
      orderId: fixtureOrderId,
      productName: fixtureProductName,
      dueDate: fixtureDueDate,
    });
    await createFixtureOrder({
      orderId: earlierSortOrderId,
      productName: `${productPrefix} earlier sort fixture`,
      dueDate: dateOffset(3),
    });
    await createFixtureOrder({
      orderId: laterSortOrderId,
      productName: `${productPrefix} later sort fixture`,
      dueDate: dateOffset(12),
    });
  });

  afterAll(async () => {
    try {
      const ownedRecords = [];
      const ownershipFilters = [];
      const knownOrderIds = [...createdOrderIds, ...fixtureOrderIds];

      if (knownOrderIds.length > 0) {
        ownershipFilters.push({ orderId: { in: knownOrderIds } });
      }
      if (apiProductNames.size > 0) {
        ownershipFilters.push({ productName: { in: [...apiProductNames] } });
      }

      if (ownershipFilters.length > 0) {
        ownedRecords.push(
          ...(await prisma.productionOrder.findMany({
            where: { OR: ownershipFilters },
            select: { orderId: true },
          })),
        );
      }

      const orderIdsToDelete = [
        ...new Set([
          ...knownOrderIds,
          ...ownedRecords.map((order) => order.orderId),
        ]),
      ];
      if (orderIdsToDelete.length > 0) {
        await prisma.productionOrder.deleteMany({
          where: { orderId: { in: orderIdsToDelete } },
        });
      }
    } finally {
      await disconnectDatabase();
    }
  });

  describe("GET /api/orders", () => {
    test("returns orders in the API representation with date-only due dates", async () => {
      const response = await request(app).get("/api/orders");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.orders)).toBe(true);

      for (const order of response.body.orders) {
        expect(Object.keys(order).sort()).toEqual(
          ["id", "productName", "quantity", "status", "dueDate", "createdAt"].sort(),
        );
        expect(order.id).toEqual(expect.any(String));
        expect(order.productName).toEqual(expect.any(String));
        expect(order.quantity).toEqual(expect.any(Number));
        expect(order.status).toEqual(expect.any(String));
        expect(order.dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(Number.isNaN(Date.parse(order.createdAt))).toBe(false);
      }

      expect(
        response.body.orders.find((order) => order.id === fixtureOrderId),
      ).toMatchObject({
        productName: fixtureProductName,
        quantity: 25,
        status: "PENDING",
        dueDate: fixtureDueDate,
      });
    });

    test("returns orders sorted by ascending due date", async () => {
      const response = await request(app).get("/api/orders");

      expect(response.status).toBe(200);
      const { orders } = response.body;
      const earlierIndex = orders.findIndex(
        (order) => order.id === earlierSortOrderId,
      );
      const laterIndex = orders.findIndex(
        (order) => order.id === laterSortOrderId,
      );

      expect(earlierIndex).toBeGreaterThanOrEqual(0);
      expect(laterIndex).toBeGreaterThanOrEqual(0);
      expect(earlierIndex).toBeLessThan(laterIndex);
      for (let index = 1; index < orders.length; index += 1) {
        expect(orders[index - 1].dueDate <= orders[index].dueDate).toBe(true);
      }
    });
  });

  describe("GET /api/health", () => {
    test("returns the API health response", async () => {
      const response = await request(app).get("/api/health");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: "Production Order Management API is running.",
      });
    });
  });

  describe("POST /api/orders", () => {
    test("creates an order with a generated ID and PENDING status", async () => {
      const { response, productName, dueDate } =
        await postTestOrder("create success");
      const currentYear = new Date().getFullYear();

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Production order created successfully.",
      );
      expect(response.body.order.id).toMatch(
        new RegExp(`^PO-${currentYear}-[A-F0-9]{8}$`),
      );
      expect(response.body.order).toMatchObject({
        productName,
        quantity: 12,
        status: "PENDING",
        dueDate,
      });
      expect(Object.keys(response.body.order).sort()).toEqual(
        ["id", "productName", "quantity", "status", "dueDate", "createdAt"].sort(),
      );
    });

    test.each([
      [
        "an empty product name",
        { productName: "   ", quantity: 1, dueDate: dateOffset(2) },
      ],
      [
        "zero quantity",
        { productName: "Invalid zero", quantity: 0, dueDate: dateOffset(2) },
      ],
      [
        "negative quantity",
        { productName: "Invalid negative", quantity: -2, dueDate: dateOffset(2) },
      ],
      [
        "a past due date",
        { productName: "Invalid date", quantity: 1, dueDate: dateOffset(-1) },
      ],
      [
        "unexpected request fields",
        {
          productName: "Unexpected field",
          quantity: 1,
          dueDate: dateOffset(2),
          status: "COMPLETED",
        },
      ],
    ])("rejects %s without creating a record", async (description, payload) => {
      const countBefore = await prisma.productionOrder.count();
      const response = await request(app).post("/api/orders").send(payload);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toEqual(expect.any(String));
      expect(await prisma.productionOrder.count()).toBe(countBefore);
    });

    test("rejects malformed JSON without creating a record", async () => {
      const countBefore = await prisma.productionOrder.count();
      const response = await request(app)
        .post("/api/orders")
        .set("Content-Type", "application/json")
        .send('{"productName":');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: expect.any(String),
      });
      expect(await prisma.productionOrder.count()).toBe(countBefore);
    });
  });

  describe("PATCH /api/orders/:id", () => {
    test("updates the order and returns it inside the response envelope", async () => {
      const { response: createResponse } = await postTestOrder("patch target");
      expect(createResponse.status).toBe(201);
      const orderId = createResponse.body.order.id;

      const response = await request(app)
        .patch(`/api/orders/${encodeURIComponent(orderId)}`)
        .send({ status: "IN_PROGRESS" });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        success: true,
        message: "Production order status updated successfully.",
        order: {
          id: orderId,
          status: "IN_PROGRESS",
        },
      });
      expect(Object.keys(response.body.order).sort()).toEqual(
        ["id", "productName", "quantity", "status", "dueDate", "createdAt"].sort(),
      );
      expect(response.body.order.dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(response.body.order.createdAt))).toBe(false);
    });

    test("rejects an invalid status", async () => {
      const countBefore = await prisma.productionOrder.count();
      const response = await request(app)
        .patch(`/api/orders/UNKNOWN-${suiteToken}`)
        .send({ status: "CANCELLED" });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(await prisma.productionOrder.count()).toBe(countBefore);
    });

    test("enforces forward-only status transitions", async () => {
      const { response: createResponse } = await postTestOrder("transition rules");
      expect(createResponse.status).toBe(201);
      const orderId = createResponse.body.order.id;

      const started = await request(app)
        .patch(`/api/orders/${encodeURIComponent(orderId)}`)
        .send({ status: "IN_PROGRESS" });
      expect(started.status).toBe(200);

      const reversed = await request(app)
        .patch(`/api/orders/${encodeURIComponent(orderId)}`)
        .send({ status: "PENDING" });
      expect(reversed.status).toBe(409);
      expect(reversed.body.success).toBe(false);
      expect(reversed.body.message).toMatch(/cannot transition/i);
      expect((await prisma.productionOrder.findUnique({ where: { orderId } })).status)
        .toBe("IN_PROGRESS");

      const completed = await request(app)
        .patch(`/api/orders/${encodeURIComponent(orderId)}`)
        .send({ status: "COMPLETED" });
      expect(completed.status).toBe(200);

      const reopened = await request(app)
        .patch(`/api/orders/${encodeURIComponent(orderId)}`)
        .send({ status: "IN_PROGRESS" });
      expect(reopened.status).toBe(409);
    });

    test("returns 404 for a nonexistent order ID", async () => {
      const orderId = `NOT-FOUND-${randomUUID()}`;
      const response = await request(app)
        .patch(`/api/orders/${encodeURIComponent(orderId)}`)
        .send({ status: "IN_PROGRESS" });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/not found/i);
    });
  });

  describe("unknown route", () => {
    test("returns the standard not-found response", async () => {
      const response = await request(app).get("/api/unknown-endpoint");

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        success: false,
        message: "Route not found.",
      });
    });
  });
});
