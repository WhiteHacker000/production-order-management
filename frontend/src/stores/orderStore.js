import { defineStore } from 'pinia'
import { orderService } from '../services/orderService.js'
import { createOrderActions } from './orderStoreActions.js'
import { useNotificationStore } from './notificationStore.js'

export const useOrderStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    fetchRequestId: 0,
    loadError: '',
    createError: '',
    updateError: '',
    creating: false,
    updatingOrderIds: new Set(),
    searchQuery: '',
    filters: { status: 'ALL', sortDirection: 'asc' },
    page: 1,
    pageSize: 10,
  }),
  getters: {
    totalOrders: (state) => state.orders.length,
    pendingOrders: (state) => state.orders.filter((order) => order.status === 'PENDING').length,
    inProgressOrders: (state) => state.orders.filter((order) => order.status === 'IN_PROGRESS').length,
    completedOrders: (state) => state.orders.filter((order) => order.status === 'COMPLETED').length,
    overdueOrders: (state) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
      return state.orders.filter((order) => order.dueDate < todayDate && order.status !== 'COMPLETED')
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredOrders.length / this.pageSize))
    },
    paginatedOrders() {
      const start = (this.page - 1) * this.pageSize
      return this.filteredOrders.slice(start, start + this.pageSize)
    },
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
    ...createOrderActions(orderService, (notification) => useNotificationStore().notify(notification)),
    setSearchQuery(value) {
      this.searchQuery = value
      this.page = 1
    },
    setStatusFilter(status) {
      this.filters.status = status
      this.page = 1
    },
    setSortDirection(direction) {
      this.filters.sortDirection = direction
      this.page = 1
    },
    setPage(page) {
      this.page = Math.min(Math.max(1, page), this.totalPages)
    },
    clearFilters() {
      this.searchQuery = ''
      this.filters.status = 'ALL'
      this.filters.sortDirection = 'asc'
      this.page = 1
    },
  },
})
