<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { useOrderStore } from '../stores/orderStore.js'
import { useNotificationStore } from '../stores/notificationStore.js'
import { notifyOrderValidationFailure } from '../utils/orderNotificationEvents.js'
import { contextualErrorA11yProps } from '../utils/notificationA11y.js'
import { runValidatedSubmission } from '../utils/validatedSubmission.js'
import { preferences } from '../composables/usePreferences.js'

const emit = defineEmits(['close', 'created'])
const store = useOrderStore()
const notifications = useNotificationStore()
const panel = ref(null)
const productName = ref('')
const quantity = ref('')
const dueDate = ref('')
const errors = ref({})
const submitting = ref(false)
let previousFocus
let previousBodyOverflow = ''
const now = new Date()
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

const valid = computed(() => productName.value.trim() && quantity.value && dueDate.value)

function validate() {
  errors.value = {}
  if (!productName.value.trim()) errors.value.productName = 'Product name is required.'
  if (!quantity.value) errors.value.quantity = 'Quantity is required.'
  else if (!Number.isInteger(Number(quantity.value)) || Number(quantity.value) <= 0) errors.value.quantity = 'Enter a positive whole number.'
  if (!dueDate.value) errors.value.dueDate = 'Due date is required.'
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate.value) || Number.isNaN(new Date(`${dueDate.value}T00:00:00`).getTime())) errors.value.dueDate = 'Enter a valid date.'
  else if (dueDate.value < today) errors.value.dueDate = 'Due date cannot be earlier than today.'
  return Object.keys(errors.value).length === 0
}

async function submit() {
  const result = await runValidatedSubmission({
    validate,
    onInvalid: () => notifyOrderValidationFailure(notifications, errors.value),
    request: async () => {
      submitting.value = true
      try {
        return await store.createOrder({
          productName: productName.value.trim(),
          quantity: Number(quantity.value),
          dueDate: dueDate.value,
        })
      } finally {
        submitting.value = false
      }
    },
  })
  if (result.ok) emit('created', result)
}

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
  if (event.key !== 'Tab' || !panel.value) return
  const focusable = [...panel.value.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])')]
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable.at(-1)
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}

onMounted(() => {
  previousFocus = document.activeElement
  previousBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  document.addEventListener('keydown', onKeydown)
  nextTick(() => panel.value?.querySelector('input')?.focus())
})
onBeforeUnmount(() => {
  document.body.style.overflow = previousBodyOverflow
  document.removeEventListener('keydown', onKeydown)
  if (previousFocus?.isConnected) previousFocus.focus()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div class="modal-overlay" role="presentation" @mousedown.self="$emit('close')">
        <section ref="panel" class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="order-form-title">
          <header class="modal-header">
            <div>
              <p>New production request</p>
              <h2 id="order-form-title">Create production order</h2>
            </div>
            <button class="close-button" type="button" aria-label="Close modal" @click="$emit('close')"><X :size="18" /></button>
          </header>
          <div v-if="store.createError" class="form-error" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">{{ store.createError }}</div>
          <form novalidate @submit.prevent="submit">
            <div class="field">
              <label for="productName">Product Name</label>
              <input id="productName" v-model="productName" type="text" :aria-invalid="!!errors.productName" :aria-describedby="errors.productName ? 'productName-error' : undefined" placeholder="Enter product name" @blur="validate" />
              <span v-if="errors.productName" id="productName-error" class="field-error">{{ errors.productName }}</span>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="quantity">Quantity</label>
                <input id="quantity" v-model="quantity" type="number" min="1" step="1" :aria-invalid="!!errors.quantity" :aria-describedby="errors.quantity ? 'quantity-error' : undefined" placeholder="0" @blur="validate" />
                <span v-if="errors.quantity" id="quantity-error" class="field-error">{{ errors.quantity }}</span>
              </div>
              <div class="field">
                <label for="dueDate">Due Date</label>
                <input id="dueDate" v-model="dueDate" type="date" :min="today" :aria-invalid="!!errors.dueDate" :aria-describedby="errors.dueDate ? 'dueDate-error' : undefined" @blur="validate" />
                <span v-if="errors.dueDate" id="dueDate-error" class="field-error">{{ errors.dueDate }}</span>
              </div>
            </div>
            <footer class="modal-footer">
              <button class="secondary-button" type="button" :disabled="submitting" @click="$emit('close')">Cancel</button>
              <button class="submit-button" type="submit" :disabled="submitting">{{ submitting ? 'Creating...' : 'Create Order' }}</button>
            </footer>
          </form>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay { position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.72);backdrop-filter:blur(4px); }
.modal-panel { width:min(520px,100%);border:1px solid var(--glass-border);border-radius:12px;background:rgba(17,17,17,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 24px 70px rgba(0,0,0,.55);transition:transform 180ms ease; }
.modal-header { min-height:82px;display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--border); }
.modal-header p { margin:0 0 5px;color:var(--text-muted);font-size:10px;text-transform:uppercase;letter-spacing:.11em; }
.modal-header h2 { margin:0;font-size:18px;letter-spacing:-.02em; }
.close-button { width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text-secondary); }
form { padding:20px; }
.form-error { margin:14px 20px 0;border:1px solid #4a3030;border-radius:8px;background:#171111;color:#e1b8b8;padding:10px 12px;font-size:11px; }
.field { display:flex;flex-direction:column;gap:7px; }
.field label { color:var(--text-secondary);font-size:12px;font-weight:700; }
.field input { width:100%;height:42px;border:1px solid var(--border);border-radius:8px;background:#0b0b0b;color:var(--text);padding:0 11px;outline:0; }
.field input:focus { border-color:#4a7545;box-shadow:0 0 0 3px rgba(44,143,37,.08); }
.field input[aria-invalid="true"] { border-color:#744444; }
.field-error { min-height:14px;color:#c98c8c;font-size:11px; }
.form-grid { display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px; }
.modal-footer { display:flex;justify-content:flex-end;gap:8px;margin-top:22px;padding-top:16px;border-top:1px solid var(--border); }
.secondary-button,.submit-button { height:40px;border-radius:8px;padding:0 14px;font-size:12px;font-weight:700; }
.secondary-button { border:1px solid var(--border);background:var(--surface);color:var(--text-secondary); }
.submit-button { border:1px solid rgba(57,197,47,.45);background:var(--green);color:#fff; }
.submit-button:not(:disabled):hover { border-color:var(--green-bright);background:#338d2e; }
@media (max-width:767px) { .modal-overlay { align-items:end;padding:0; } .modal-panel { width:100%;border-radius:12px 12px 0 0; } .form-grid { grid-template-columns:1fr; } }
</style>
