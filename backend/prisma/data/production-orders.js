// Fixed UTC anchor keeps demo order dates deterministic across seed runs.
const seedAnchor = Date.UTC(2026, 11, 28);
const productNames = [
  "Precision Gear Assembly",
  "Hydraulic Valve Unit",
  "Steel Bearing Housing",
  "Control Panel Enclosure",
  "Drive Shaft Kit",
  "Motor Mount Bracket",
  "Industrial Pump Assembly",
  "Mechanical Coupling Unit",
  "Electrical Distribution Panel",
  "CNC Machined Components",
];

const dateAtOffset = (days) => new Date(seedAnchor + days * 86_400_000);

function getStatus(index) {
  if (index < 33) return "PENDING";
  if (index < 61) return "IN_PROGRESS";
  return "COMPLETED";
}

function getDueDateOffset(index, status) {
  const isOverdueActiveOrder =
    status !== "COMPLETED" &&
    (index < 5 || (index >= 33 && index < 38));

  if (isOverdueActiveOrder) return -1 - ((index * 7) % 25);
  if (status === "COMPLETED") return -5 - ((index * 17) % 116);
  return (index * 13) % 91;
}

function getCreatedDateOffset(index, status, dueDateOffset) {
  if (status === "COMPLETED") {
    const daysBeforeDue = 5 + ((index * 7) % 60);
    return dueDateOffset - daysBeforeDue;
  }

  if (dueDateOffset < 0) {
    return dueDateOffset - 10 - (index % 30);
  }

  return -2 - ((index * 11) % 160);
}

export const additionalProductionOrders = Array.from(
  { length: 94 },
  (_, index) => {
    const sequence = index + 7;
    const status = getStatus(index);
    const dueDateOffset = getDueDateOffset(index, status);
    const createdDateOffset = getCreatedDateOffset(
      index,
      status,
      dueDateOffset,
    );

    return {
      orderId: `PO-2026-${String(sequence).padStart(3, "0")}`,
      productName: productNames[index % productNames.length],
      quantity: 60 + ((index * 137) % 941),
      status,
      dueDate: dateAtOffset(dueDateOffset),
      createdAt: dateAtOffset(createdDateOffset),
    };
  },
);
