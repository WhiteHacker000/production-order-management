import test from 'node:test'
import assert from 'node:assert/strict'
import { createOrderActions } from '../src/stores/orderStoreActions.js'

function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

function createContext(service, values = {}, notifications = []) {
  return Object.assign({
    orders: [],
    loading: false,
    fetchRequestId: 0,
    loadError: '',
    createError: '',
    updateError: '',
    creating: false,
    updatingOrderIds: new Set(),
  }, createOrderActions(service, (notification) => { notifications.push(notification) }), values)
}

test('create action reports creation while exposing a failed refresh and retaining the created row', async () => {
  const created = { id: 'PO-1', productName: 'Gear', quantity: 2, status: 'PENDING', dueDate: '2027-01-02' }
  const notifications = []
  const store = createContext({
    async createOrder() { return created },
    async getOrders() { throw new Error('API unavailable') },
  }, {}, notifications)

  const result = await store.createOrder({ productName: 'Gear', quantity: 2, dueDate: '2027-01-02' })
  assert.deepEqual(result, { ok: true, order: created, refreshed: false, warning: 'API unavailable' })
  assert.deepEqual(store.orders, [created])
  assert.equal(store.loadError, 'API unavailable')
  assert.equal(store.creating, false)
  assert.deepEqual(notifications.map(({ type, title }) => ({ type, title })), [
    { type: 'warning', title: 'Order created; refresh incomplete' },
  ])
})

test('successful create and status events notify once, and API failures notify as errors', async () => {
  const notifications = []
  const order = { id: 'PO-2', productName: 'Valve', quantity: 3, status: 'PENDING', dueDate: '2027-02-01' }
  const store = createContext({
    async createOrder() { return order },
    async getOrders() { return [order] },
    async updateOrderStatus() { return { ...order, status: 'IN_PROGRESS' } },
  }, {}, notifications)
  await store.createOrder({})
  await store.updateOrderStatus(order.id, 'IN_PROGRESS')
  assert.deepEqual(notifications.map((item) => item.type), ['success', 'success'])

  const failures = []
  const failedStore = createContext({
    async getOrders() { throw new Error('Orders unavailable') },
    async createOrder() { throw new Error('Create rejected') },
    async updateOrderStatus() { throw new Error('Update rejected') },
  }, { orders: [order] }, failures)
  await failedStore.fetchOrders()
  await failedStore.createOrder({})
  await failedStore.updateOrderStatus(order.id, 'IN_PROGRESS')
  assert.deepEqual(failures.map((item) => item.type), ['error', 'error', 'error'])
})

test('only the newest overlapping fetch can replace store data or clear loading', async () => {
  const first = deferred()
  const second = deferred()
  let calls = 0
  const store = createContext({
    getOrders() { calls += 1; return calls === 1 ? first.promise : second.promise },
  })
  const firstResult = store.fetchOrders()
  const secondResult = store.fetchOrders()
  first.resolve([{ id: 'stale' }])
  assert.equal((await firstResult).reason, 'superseded')
  assert.equal(store.loading, true)
  second.resolve([{ id: 'latest' }])
  assert.deepEqual((await secondResult).orders, [{ id: 'latest' }])
  assert.deepEqual(store.orders, [{ id: 'latest' }])
  assert.equal(store.loading, false)
})

test('a duplicate status update for one order is rejected until the first request settles', async () => {
  const update = deferred()
  let calls = 0
  const store = createContext({
    async updateOrderStatus() { calls += 1; return update.promise },
  }, { orders: [{ id: 'PO-1', status: 'PENDING' }] })

  const first = store.updateOrderStatus('PO-1', 'IN_PROGRESS')
  const duplicate = await store.updateOrderStatus('PO-1', 'COMPLETED')
  assert.deepEqual(duplicate, { ok: false, reason: 'already-updating' })
  assert.equal(calls, 1)
  update.resolve({ id: 'PO-1', status: 'IN_PROGRESS' })
  assert.equal((await first).ok, true)
  assert.equal(store.orders[0].status, 'IN_PROGRESS')
  assert.equal(store.updatingOrderIds.size, 0)
})
