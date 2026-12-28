import axios from 'axios'
import mockOrderService from './mockOrderService.js'

const useMockData = import.meta.env.VITE_USE_MOCK_DATA !== 'false'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

const realOrderService = {
  async getOrders() {
    const { data } = await api.get('/orders')
    const orders = Array.isArray(data) ? data : data?.orders
    if (!Array.isArray(orders)) throw new Error('The production orders API returned an invalid response.')
    return orders
  },
  async createOrder(payload) {
    const { data } = await api.post('/orders', payload)
    const order = data?.order || data
    if (!order?.id) throw new Error('The production orders API returned an invalid creation response.')
    return order
  },
  async updateOrderStatus(id, status) {
    const { data } = await api.patch(`/orders/${encodeURIComponent(id)}`, { status })
    if (!data?.order?.id) throw new Error('The production orders API returned an invalid status response.')
    return data.order
  },
}

export const orderService = useMockData ? mockOrderService : realOrderService

export function getOrderServiceMode() {
  return useMockData ? 'mock' : 'api'
}
