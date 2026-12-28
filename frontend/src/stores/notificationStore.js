import { defineStore } from 'pinia'
import { preferences } from '../composables/usePreferences.js'

const notificationTypes = new Set(['success', 'error', 'warning', 'info'])
let nextNotificationId = 1

export const useNotificationStore = defineStore('notifications', {
  state: () => ({ notifications: [] }),
  actions: {
    notify({ type = 'info', title, message, dedupeKey } = {}) {
      if (!preferences.notificationsEnabled) return { ok: false, reason: 'disabled' }
      if (!notificationTypes.has(type) || !message) return { ok: false, reason: 'invalid' }
      if (dedupeKey && this.notifications.some((item) => item.dedupeKey === dedupeKey)) {
        return { ok: false, reason: 'duplicate' }
      }

      const notification = {
        id: nextNotificationId++,
        type,
        title: title || ({ success: 'Success', error: 'Request failed', warning: 'Attention', info: 'Information' }[type]),
        message,
        dedupeKey,
      }
      this.notifications = [...this.notifications.slice(-3), notification]
      return { ok: true, notification }
    },
    dismiss(id) {
      this.notifications = this.notifications.filter((item) => item.id !== id)
    },
    clear() {
      this.notifications = []
    },
  },
})
