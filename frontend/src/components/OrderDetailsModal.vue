<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'

defineProps({ order: { type: Object, required: true } })
const emit = defineEmits(['close'])
const panel = ref(null)
let previousFocus
let previousBodyOverflow = ''

function onKeydown(event) {
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !panel.value) return
  const focusable = [...panel.value.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')]
  if (!focusable.length) {
    event.preventDefault()
    panel.value.focus()
    return
  }
  const first = focusable[0]
  const last = focusable.at(-1)
  if (event.shiftKey && (document.activeElement === first || !panel.value.contains(document.activeElement))) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (document.activeElement === last || !panel.value.contains(document.activeElement))) {
    event.preventDefault()
    first.focus()
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-MY', { day: '2-digit', month: 'long', year: 'numeric' })
    .format(new Date(`${value.slice(0, 10)}T00:00:00`))
}

function formatTimestamp(value) {
  return value
    ? new Intl.DateTimeFormat('en-MY', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
    : 'Not available'
}

onMounted(() => {
  previousFocus = document.activeElement
  previousBodyOverflow = document.body.style.overflow
  document.addEventListener('keydown', onKeydown)
  document.body.style.overflow = 'hidden'
  nextTick(() => panel.value?.querySelector('button')?.focus())
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = previousBodyOverflow
  if (previousFocus?.isConnected) previousFocus.focus()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div class="details-overlay" role="presentation" @mousedown.self="emit('close')">
        <section ref="panel" class="details-panel" role="dialog" aria-modal="true" aria-labelledby="order-details-title" tabindex="-1">
          <header>
            <div>
              <p>Production order details</p>
              <h2 id="order-details-title">{{ order.id }}</h2>
            </div>
            <button type="button" class="close-button" aria-label="Close order details" @click="emit('close')"><X :size="18" /></button>
          </header>
          <dl>
            <div><dt>Product</dt><dd>{{ order.productName }}</dd></div>
            <div><dt>Quantity</dt><dd>{{ order.quantity.toLocaleString() }} units</dd></div>
            <div><dt>Status</dt><dd>{{ order.status.replace('_', ' ') }}</dd></div>
            <div><dt>Due date</dt><dd>{{ formatDate(order.dueDate) }}</dd></div>
            <div><dt>Order created</dt><dd>{{ formatTimestamp(order.createdAt) }}</dd></div>
          </dl>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.details-overlay { position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.72);backdrop-filter:blur(4px); }
.details-panel { width:min(480px,100%);border:1px solid var(--glass-border);border-radius:12px;background:rgba(17,17,17,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 24px 70px rgba(0,0,0,.55);transition:transform 180ms ease; }
header { min-height:78px;display:flex;align-items:center;justify-content:space-between;padding:15px 19px;border-bottom:1px solid var(--border); }
header p { margin:0 0 5px;color:var(--text-muted);font-size:10px;text-transform:uppercase;letter-spacing:.11em; }
header h2 { margin:0;font-size:17px; }
.close-button { width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text-secondary); }
dl { margin:0;padding:8px 19px 16px; }
dl div { display:grid;grid-template-columns:130px 1fr;gap:12px;padding:13px 0;border-bottom:1px solid #1d1d1d; }
dl div:last-child { border-bottom:0; }
dt { color:var(--text-muted);font-size:11px; }
dd { margin:0;color:var(--text);font-size:12px;font-weight:600; }
</style>
