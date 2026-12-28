import { reactive, ref, watch } from 'vue'
import {
  defaultPreferences,
  readStoredPreferences,
  writeStoredPreferences,
} from './preferenceStorage.js'

export const preferences = reactive(readStoredPreferences())
export const preferenceError = ref('')

watch(
  preferences,
  (value) => {
    preferenceError.value = writeStoredPreferences(value)
  },
  { deep: true },
)

export function getDefaultRoute() {
  return `/${preferences.defaultPage}`
}

export function resetPreferences() {
  Object.assign(preferences, defaultPreferences)
}
