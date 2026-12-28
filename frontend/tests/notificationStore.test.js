import test from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { preferences } from '../src/composables/usePreferences.js'
import { useNotificationStore } from '../src/stores/notificationStore.js'
import { notificationDurationMs } from '../src/utils/notificationTiming.js'
import { notifyOrderValidationFailure } from '../src/utils/orderNotificationEvents.js'

test('notification preference disables delivery and re-enables it without changing duration', () => {
  setActivePinia(createPinia())
  const store = useNotificationStore()
  const previousEnabled = preferences.notificationsEnabled
  const previousDuration = preferences.notificationDuration
  try {
    preferences.notificationsEnabled = false
    assert.deepEqual(store.notify({ type: 'success', message: 'Saved' }), { ok: false, reason: 'disabled' })
    assert.equal(store.notifications.length, 0)

    preferences.notificationsEnabled = true
    preferences.notificationDuration = 8
    assert.equal(store.notify({ type: 'info', message: 'Ready' }).ok, true)
    assert.equal(notificationDurationMs(preferences.notificationDuration), 8000)
    assert.equal(notificationDurationMs(3), 3000)
  } finally {
    preferences.notificationsEnabled = previousEnabled
    preferences.notificationDuration = previousDuration
  }
})

test('notification store supports all types and suppresses duplicate active events', () => {
  setActivePinia(createPinia())
  const store = useNotificationStore()
  store.clear()
  for (const type of ['success', 'error', 'warning', 'info']) {
    assert.equal(store.notify({ type, message: type }).ok, true)
  }
  assert.equal(store.notifications.length, 4)
  assert.equal(store.notify({ type: 'error', message: 'same event', dedupeKey: 'event:1' }).ok, true)
  assert.deepEqual(store.notify({ type: 'error', message: 'same event again', dedupeKey: 'event:1' }), { ok: false, reason: 'duplicate' })
  store.dismiss(store.notifications.at(-1).id)
  assert.equal(store.notifications.length, 3)
  store.clear()
  assert.equal(store.notifications.length, 0)
})

test('order validation sends one useful in-app notification for invalid submission', () => {
  const captured = []
  const result = notifyOrderValidationFailure({ notify: (item) => { captured.push(item) } }, {
    productName: 'Product name is required.',
    quantity: 'Enter a positive whole number.',
  })
  assert.equal(result, undefined)
  assert.deepEqual(captured, [{
    type: 'error',
    title: 'Check the order details',
    message: 'Product name is required. Enter a positive whole number.',
    dedupeKey: 'order:create:validation',
  }])
})
