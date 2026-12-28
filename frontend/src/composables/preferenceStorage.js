export const preferenceStorageKey = 'sudu-production-dashboard-preferences'

export const defaultPreferences = Object.freeze({
  defaultPage: 'overview',
  tableDensity: 'comfortable',
  notificationsEnabled: true,
  notificationDuration: 4,
})

const pages = new Set(['overview', 'orders', 'analytics', 'settings'])
const durations = new Set([3, 4, 5, 8])

export function normalizePreferences(value = {}) {
  const saved = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  return {
    defaultPage: pages.has(saved.defaultPage) ? saved.defaultPage : defaultPreferences.defaultPage,
    tableDensity: saved.tableDensity === 'compact' ? 'compact' : defaultPreferences.tableDensity,
    notificationsEnabled: typeof saved.notificationsEnabled === 'boolean'
      ? saved.notificationsEnabled
      : typeof saved.successNotifications === 'boolean'
        ? saved.successNotifications
        : defaultPreferences.notificationsEnabled,
    notificationDuration: durations.has(saved.notificationDuration)
      ? saved.notificationDuration
      : defaultPreferences.notificationDuration,
  }
}

export function readStoredPreferences(storage) {
  try {
    const source = storage ?? globalThis.localStorage
    return normalizePreferences(JSON.parse(source?.getItem(preferenceStorageKey) || '{}'))
  } catch {
    return { ...defaultPreferences }
  }
}

export function writeStoredPreferences(value, storage) {
  try {
    const target = storage ?? globalThis.localStorage
    if (!target?.setItem) throw new Error('Browser storage is unavailable.')
    target.setItem(preferenceStorageKey, JSON.stringify(normalizePreferences(value)))
    return ''
  } catch (error) {
    return `Unable to save preferences: ${error?.message || 'Browser storage is unavailable.'}`
  }
}
