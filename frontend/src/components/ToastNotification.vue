<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { AlertTriangle, CircleCheck, CircleX, Info, X } from 'lucide-vue-next'
import { preferences } from '../composables/usePreferences.js'
import { useNotificationStore } from '../stores/notificationStore.js'
import { notificationDurationMs } from '../utils/notificationTiming.js'
import { createNotificationTimerManager } from '../utils/notificationTimers.js'
import { scrollToNewestIfOverflow } from '../utils/notificationScroll.js'

const store = useNotificationStore()
const stack = ref(null)
const timers = createNotificationTimerManager({
  onExpire: (id) => store.dismiss(id),
  getDurationMs: () => notificationDurationMs(preferences.notificationDuration),
})
const icons = { success: CircleCheck, error: CircleX, warning: AlertTriangle, info: Info }

function captureStack(element) {
  stack.value = element?.$el || element
}

function onFocusout(event, id) {
  if (!event.currentTarget.contains(event.relatedTarget)) timers.resume(id, 'focus')
}

watch(
  () => store.notifications.map((item) => item.id),
  async (ids, previousIds = []) => {
    const activeIds = new Set(ids)
    for (const id of previousIds) if (!activeIds.has(id)) timers.clear(id)
    for (const notification of store.notifications) {
      if (!timers.has(notification.id)) timers.schedule(notification.id)
    }
    if (ids.some((id) => !previousIds.includes(id))) {
      await nextTick()
      scrollToNewestIfOverflow(stack.value)
    }
  },
  { immediate: true },
)

watch(() => preferences.notificationDuration, () => timers.resetDuration())

watch(() => preferences.notificationsEnabled, (enabled) => {
  if (!enabled) store.clear()
})

onBeforeUnmount(() => {
  timers.clearAll()
})

function dismiss(id) {
  timers.clear(id)
  store.dismiss(id)
}
</script>

<template>
  <TransitionGroup :ref="captureStack" name="toast" tag="section" class="notification-stack" aria-label="Notifications">
    <article
      v-for="notification in store.notifications"
      :key="notification.id"
      class="notification"
      :class="`notification--${notification.type}`"
      :role="notification.type === 'error' ? 'alert' : 'status'"
      :aria-live="notification.type === 'error' ? 'assertive' : 'polite'"
      aria-atomic="true"
      @mouseenter="timers.pause(notification.id, 'hover')"
      @mouseleave="timers.resume(notification.id, 'hover')"
      @focusin="timers.pause(notification.id, 'focus')"
      @focusout="onFocusout($event, notification.id)"
    >
      <component :is="icons[notification.type]" class="notification-icon" :size="19" aria-hidden="true" />
      <div class="notification-copy">
        <strong>{{ notification.title }}</strong>
        <p>{{ notification.message }}</p>
      </div>
      <button type="button" :aria-label="`Dismiss ${notification.title.toLowerCase()} notification`" @click="dismiss(notification.id)">
        <X :size="15" />
      </button>
    </article>
  </TransitionGroup>
</template>

<style scoped>
.notification-stack { position:fixed;right:18px;bottom:18px;z-index:120;width:min(390px,calc(100vw - 28px));display:flex;flex-direction:column;gap:9px;max-height:min(60vh,440px);overflow:auto;overscroll-behavior:contain; }
.notification { display:flex;align-items:flex-start;gap:11px;min-height:66px;padding:12px 11px 12px 13px;border:1px solid rgba(255,255,255,.12);border-left-width:3px;border-radius:var(--radius);background:rgba(16,17,16,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 36px rgba(0,0,0,.38);color:var(--text); }
.notification--success { border-left-color:var(--green); }
.notification--error { border-left-color:#c36b66; }
.notification--warning { border-left-color:#c49a54; }
.notification--info { border-left-color:#7895a5; }
.notification-icon { flex:none;margin-top:1px; }
.notification--success .notification-icon { color:#75bd6b; }
.notification--error .notification-icon { color:#df8983; }
.notification--warning .notification-icon { color:#d7b276; }
.notification--info .notification-icon { color:#9ab5c3; }
.notification-copy { flex:1;min-width:0; }
.notification-copy strong { display:block;font-size:12px;line-height:1.35; }
.notification-copy p { margin:3px 0 0;color:#c1c4c1;font-size:12px;line-height:1.4;overflow-wrap:anywhere; }
.notification button { flex:none;width:28px;height:28px;display:grid;place-items:center;border:1px solid transparent;border-radius:6px;background:transparent;color:#aaa;transition:background 160ms ease,color 160ms ease,border-color 160ms ease; }
.notification button:hover { border-color:var(--border);background:rgba(255,255,255,.06);color:#fff; }
@media (max-width:767px) { .notification-stack { right:10px;bottom:10px;width:calc(100vw - 20px);max-height:45vh; } }
</style>
