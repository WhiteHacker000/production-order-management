import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateActiveWorkload,
  calculateMonthlyTrend,
  calculateOverdueOrders,
  calculateProductDistribution,
} from '../src/utils/orderAnalytics.js'

test('monthly trends include consecutive zero-order months using recorded timestamps', () => {
  const result = calculateMonthlyTrend([
    { createdAt: '2026-01-18T10:00:00.000Z' },
    { createdAt: '2026-03-02T08:00:00.000Z' },
    { createdAt: '2026-03-20T08:00:00.000Z' },
    { createdAt: null },
  ])
  assert.deepEqual(result, [
    { month: '2026-01', count: 1 },
    { month: '2026-02', count: 0 },
    { month: '2026-03', count: 2 },
  ])
  assert.deepEqual(calculateMonthlyTrend([{ createdAt: null }]), [])
})

test('workload, product distribution, and overdue totals use actual orders', () => {
  const orders = [
    { productName: 'Gear', quantity: 8, status: 'PENDING', dueDate: '2026-12-01' },
    { productName: 'Gear', quantity: 4, status: 'COMPLETED', dueDate: '2026-12-01' },
    { productName: 'Valve', quantity: 3, status: 'IN_PROGRESS', dueDate: '2026-12-30' },
  ]
  assert.deepEqual(calculateActiveWorkload(orders), [
    { productName: 'Gear', quantity: 8 },
    { productName: 'Valve', quantity: 3 },
  ])
  assert.deepEqual(calculateProductDistribution(orders), [
    { productName: 'Gear', count: 2 },
    { productName: 'Valve', count: 1 },
  ])
  assert.deepEqual(calculateOverdueOrders(orders, '2026-12-28'), [orders[0]])
})
