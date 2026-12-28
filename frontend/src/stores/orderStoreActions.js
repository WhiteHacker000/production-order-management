export function createOrderActions(orderService, notify = () => {}) {
  return {
    async fetchOrders({ notifyOnError = true } = {}) {
      const requestId = ++this.fetchRequestId
      this.loading = true
      this.loadError = ''
      try {
        const orders = await orderService.getOrders()
        if (requestId !== this.fetchRequestId) return { ok: false, reason: 'superseded' }
        this.orders = orders
        return { ok: true, orders }
      } catch (error) {
        const message = error?.response?.data?.message || error?.message || 'Unable to load production orders.'
        if (requestId === this.fetchRequestId) this.loadError = message
        if (requestId === this.fetchRequestId && notifyOnError) {
          notify({ type: 'error', title: 'Orders could not load', message, dedupeKey: 'orders:fetch:error' })
        }
        return { ok: false, error: message, reason: requestId === this.fetchRequestId ? 'request-failed' : 'superseded' }
      } finally {
        if (requestId === this.fetchRequestId) this.loading = false
      }
    },

    async createOrder(payload) {
      this.createError = ''
      this.creating = true
      try {
        const created = await orderService.createOrder(payload)
        const order = created?.order || created
        const refresh = await this.fetchOrders({ notifyOnError: false })
        if (!refresh.ok) {
          if (order?.id && !this.orders.some((item) => item.id === order.id)) this.orders.unshift(order)
          const warning = refresh.error || this.loadError || 'The order was created, but the latest order list could not be confirmed.'
          notify({ type: 'warning', title: 'Order created; refresh incomplete', message: warning, dedupeKey: `order:create:partial:${order?.id || 'unknown'}` })
          return { ok: true, order, refreshed: false, warning }
        }
        notify({ type: 'success', title: 'Production order created', message: `${order?.id || 'The new order'} was created successfully.`, dedupeKey: `order:create:success:${order?.id || 'unknown'}` })
        return { ok: true, order, refreshed: true }
      } catch (error) {
        const message = error?.response?.data?.message || error?.message || 'Unable to create the production order.'
        this.createError = message
        notify({ type: 'error', title: 'Order creation failed', message, dedupeKey: 'order:create:error' })
        return { ok: false, error: message, reason: 'request-failed' }
      } finally {
        this.creating = false
      }
    },

    async updateOrderStatus(id, status) {
      if (this.updatingOrderIds.has(id)) return { ok: false, reason: 'already-updating' }
      this.updateError = ''
      this.updatingOrderIds.add(id)
      try {
        const updated = await orderService.updateOrderStatus(id, status)
        const index = this.orders.findIndex((order) => order.id === id)
        if (index !== -1) this.orders[index] = updated
        notify({ type: 'success', title: 'Order status updated', message: `${id} is now ${status.replace('_', ' ').toLowerCase()}.`, dedupeKey: `order:status:${id}:${status}` })
        return { ok: true, order: updated }
      } catch (error) {
        const message = error?.response?.data?.message || error?.message || 'Unable to update the production order.'
        this.updateError = message
        notify({ type: 'error', title: 'Status update failed', message, dedupeKey: `order:status:error:${id}` })
        return { ok: false, error: message, reason: 'request-failed' }
      } finally {
        this.updatingOrderIds.delete(id)
      }
    },
  }
}
