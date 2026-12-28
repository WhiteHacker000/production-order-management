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
    return Array.isArray(data) ? data : data.orders
  },
  async createOrder(payload) {
    const { data } = await api.post('/orders', payload)
    return data
  },
  async updateOrderStatus(id, status) {
    const { data } = await api.patch(`/orders/${encodeURIComponent(id)}`, { status })
    return data.order
  },
}

export const orderService = useMockData ? mockOrderService : realOrderService

export function getOrderServiceMode() {
  return useMockData ? 'mock' : 'api'
}
