import { defineStore } from 'pinia'
import { orderService } from '../services/orderService.js'

export const useOrderStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    error: '',
    searchQuery: '',
    filters: { status: 'ALL', sortDirection: 'asc' },
  }),
  getters: {
    totalOrders: (state) => state.orders.length,
    pendingOrders: (state) => state.orders.filter((order) => order.status === 'PENDING').length,
    inProgressOrders: (state) => state.orders.filter((order) => order.status === 'IN_PROGRESS').length,
    completedOrders: (state) => state.orders.filter((order) => order.status === 'COMPLETED').length,
    filteredOrders: (state) => {
      const query = state.searchQuery.trim().toLowerCase()
      const filtered = state.orders.filter((order) => {
        const matchesQuery = !query ||
          order.id.toLowerCase().includes(query) ||
          order.productName.toLowerCase().includes(query)
        const matchesStatus = state.filters.status === 'ALL' || order.status === state.filters.status
        return matchesQuery && matchesStatus
      })
      return [...filtered].sort((a, b) => {
        const result = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        return state.filters.sortDirection === 'asc' ? result : -result
      })
    },
  },
  actions: {
    async fetchOrders() {
      this.loading = true
      this.error = ''
      try {
        this.orders = await orderService.getOrders()
      } catch (error) {
        this.error = error?.response?.data?.message || error?.message || 'Unable to load production orders.'
      } finally {
        this.loading = false
      }
    },
    async createOrder(payload) {
      this.error = ''
      try {
        await orderService.createOrder(payload)
        await this.fetchOrders()
        return true
      } catch (error) {
        this.error = error?.response?.data?.message || error?.message || 'Unable to create the production order.'
        return false
      }
    },
    async updateOrderStatus(id, status) {
      this.error = ''
      try {
        const updated = await orderService.updateOrderStatus(id, status)
        const index = this.orders.findIndex((order) => order.id === id)
        if (index !== -1) this.orders[index] = updated
        return true
      } catch (error) {
        this.error = error?.response?.data?.message || error?.message || 'Unable to update the production order.'
        return false
      }
    },
    setSearchQuery(value) {
      this.searchQuery = value
    },
    setStatusFilter(status) {
      this.filters.status = status
    },
    setSortDirection(direction) {
      this.filters.sortDirection = direction
    },
    clearFilters() {
      this.searchQuery = ''
      this.filters.status = 'ALL'
      this.filters.sortDirection = 'asc'
    },
  },
})
