function monthIndex(value) {
  const [year, month] = value.split('-').map(Number)
  return year * 12 + month - 1
}

function monthKey(index) {
  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  return `${year}-${String(month).padStart(2, '0')}`
}

export function calculateMonthlyTrend(orders, limit = 8) {
  const counts = new Map()
  for (const order of orders) {
    if (typeof order.createdAt !== 'string' || !/^\d{4}-\d{2}/.test(order.createdAt)) continue
    const month = order.createdAt.slice(0, 7)
    counts.set(month, (counts.get(month) || 0) + 1)
  }
  if (!counts.size) return []

  const latest = Math.max(...[...counts.keys()].map(monthIndex))
  const earliest = Math.min(...[...counts.keys()].map(monthIndex))
  const start = Math.max(earliest, latest - Math.max(1, limit) + 1)
  return Array.from({ length: latest - start + 1 }, (_, offset) => {
    const month = monthKey(start + offset)
    return { month, count: counts.get(month) || 0 }
  })
}

export function calculateActiveWorkload(orders, limit = 7) {
  const quantities = new Map()
  for (const order of orders) {
    if (order.status === 'COMPLETED') continue
    quantities.set(order.productName, (quantities.get(order.productName) || 0) + order.quantity)
  }
  return [...quantities.entries()]
    .map(([productName, quantity]) => ({ productName, quantity }))
    .sort((left, right) => right.quantity - left.quantity)
    .slice(0, limit)
}

export function calculateProductDistribution(orders, limit = 8) {
  const counts = new Map()
  for (const order of orders) counts.set(order.productName, (counts.get(order.productName) || 0) + 1)
  const sorted = [...counts.entries()]
    .map(([productName, count]) => ({ productName, count }))
    .sort((left, right) => right.count - left.count || left.productName.localeCompare(right.productName))
  const visible = sorted.slice(0, limit)
  const remaining = sorted.slice(limit)
  if (remaining.length) {
    visible.push({ productName: 'Other products', count: remaining.reduce((sum, item) => sum + item.count, 0) })
  }
  return visible
}

export function calculateOverdueOrders(orders, today) {
  return orders.filter((order) => order.dueDate < today && order.status !== 'COMPLETED')
}
