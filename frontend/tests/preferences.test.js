import test from 'node:test'
import assert from 'node:assert/strict'
import {
  defaultPreferences,
  normalizePreferences,
  preferenceStorageKey,
  readStoredPreferences,
  writeStoredPreferences,
} from '../src/composables/preferenceStorage.js'

function memoryStorage(initial = null) {
  let value = initial
  return {
    getItem(key) { assert.equal(key, preferenceStorageKey); return value },
    setItem(key, next) { assert.equal(key, preferenceStorageKey); value = next },
    read() { return value },
  }
}

test('preferences validate and persist supported localStorage values', () => {
  const storage = memoryStorage()
  const preferences = {
    defaultPage: 'analytics',
    tableDensity: 'compact',
    notificationsEnabled: false,
    notificationDuration: 5,
  }

  assert.equal(writeStoredPreferences(preferences, storage), '')
  assert.deepEqual(readStoredPreferences(storage), preferences)
  assert.deepEqual(JSON.parse(storage.read()), preferences)
  assert.equal(normalizePreferences({ successNotifications: false }).notificationsEnabled, false)
})

test('invalid, malformed, and unavailable storage safely fall back to defaults', () => {
  const invalid = memoryStorage(JSON.stringify({
    defaultPage: '/unknown',
    tableDensity: 'spacious',
    successNotifications: 'yes',
    notificationDuration: 999,
  }))
  assert.deepEqual(readStoredPreferences(invalid), defaultPreferences)
  assert.deepEqual(normalizePreferences(null), defaultPreferences)
  assert.deepEqual(readStoredPreferences(memoryStorage('{bad json')), defaultPreferences)
  assert.deepEqual(readStoredPreferences({ getItem() { throw new Error('blocked') } }), defaultPreferences)
  assert.match(writeStoredPreferences(defaultPreferences, { setItem() { throw new Error('blocked') } }), /Unable to save/)
  assert.match(writeStoredPreferences(defaultPreferences, null), /Unable to save/)
})
