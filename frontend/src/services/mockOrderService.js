let mockOrders = [
  { id: 'PO-2026-001', productName: 'Precision Gear Assembly', quantity: 240, status: 'IN_PROGRESS', dueDate: '2026-12-28' },
  { id: 'PO-2026-002', productName: 'Hydraulic Valve Unit', quantity: 120, status: 'PENDING', dueDate: '2026-12-30' },
  { id: 'PO-2026-003', productName: 'Steel Bearing Housing', quantity: 480, status: 'COMPLETED', dueDate: '2026-12-20' },
  { id: 'PO-2026-004', productName: 'Control Panel Enclosure', quantity: 85, status: 'PENDING', dueDate: '2027-01-05' },
  { id: 'PO-2026-005', productName: 'Drive Shaft Kit', quantity: 160, status: 'IN_PROGRESS', dueDate: '2027-01-08' },
  { id: 'PO-2026-006', productName: 'Motor Mount Bracket', quantity: 320, status: 'COMPLETED', dueDate: '2026-12-18' },
]

const delay = () => new Promise((resolve) => setTimeout(resolve, 450))

export default {
  async getOrders() {
    await delay()
    return [...mockOrders]
  },
  async createOrder(payload) {
    await delay()
    const number = String(mockOrders.length + 1).padStart(3, '0')
    const order = {
      id: `PO-2026-${number}`,
      productName: payload.productName,
      quantity: Number(payload.quantity),
      status: 'PENDING',
      dueDate: payload.dueDate,
    }
    mockOrders = [order, ...mockOrders]
    return { ...order }
  },
  async updateOrderStatus(id, status) {
    await delay()
    const index = mockOrders.findIndex((order) => order.id === id)
    if (index === -1) throw new Error('Production order not found.')
    mockOrders[index] = { ...mockOrders[index], status }
    return { ...mockOrders[index] }
  },
}
