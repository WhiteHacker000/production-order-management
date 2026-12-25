PRAGMA foreign_keys=OFF;

CREATE TABLE "ProductionOrder_new" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderId" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL CHECK ("quantity" > 0),
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "dueDate" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

INSERT INTO "ProductionOrder_new"
    ("id", "orderId", "productName", "quantity", "status", "dueDate", "createdAt", "updatedAt")
SELECT
    "id", "orderId", "productName", "quantity", "status", "dueDate", "createdAt", "updatedAt"
FROM "ProductionOrder";

DROP TABLE "ProductionOrder";
ALTER TABLE "ProductionOrder_new" RENAME TO "ProductionOrder";

CREATE UNIQUE INDEX "ProductionOrder_orderId_key" ON "ProductionOrder"("orderId");
CREATE INDEX "ProductionOrder_status_idx" ON "ProductionOrder"("status");
CREATE INDEX "ProductionOrder_dueDate_idx" ON "ProductionOrder"("dueDate");
CREATE INDEX "ProductionOrder_createdAt_idx" ON "ProductionOrder"("createdAt");

PRAGMA foreign_keys=ON;
