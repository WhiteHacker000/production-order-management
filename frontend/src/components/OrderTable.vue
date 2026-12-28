<script setup>
import { computed, ref } from 'vue'
import { ArrowRight, RefreshCw } from 'lucide-vue-next'
import { useOrderStore } from '../stores/orderStore.js'
import SearchFilter from './SearchFilter.vue'
import StatusBadge from './StatusBadge.vue'
import OrderDetailsModal from './OrderDetailsModal.vue'
import { getDataViewState } from '../utils/dataViewState.js'
import { contextualErrorA11yProps } from '../utils/notificationA11y.js'
import { preferences } from '../composables/usePreferences.js'

const store = useOrderStore()
const selectedOrder = ref(null)
const viewState = computed(() => getDataViewState({
  loading: store.loading,
  error: store.loadError,
  hasData: store.orders.length > 0,
}))

const formatDate = (value) => new Intl.DateTimeFormat('en-MY', { day:'2-digit', month:'short', year:'numeric' })
  .format(new Date(`${value}T00:00:00`))

const nextStatus = (status) => status === 'PENDING'
  ? { value:'IN_PROGRESS', label:'Start production' }
  : status === 'IN_PROGRESS'
    ? { value:'COMPLETED', label:'Mark completed' }
    : null

async function changeStatus(order) {
  const action = nextStatus(order.status)
  if (action) await store.updateOrderStatus(order.id, action.value)
}
</script>

<template>
  <section class="order-section" aria-labelledby="orders-heading">
    <div class="section-header">
      <div>
        <h2 id="orders-heading">Production Orders</h2>
        <p>{{ store.filteredOrders.length }} {{ store.filteredOrders.length === 1 ? 'order' : 'orders' }} found</p>
      </div>
      <SearchFilter />
    </div>

    <div v-if="store.loadError && store.orders.length" class="error-state" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">
      <div>
        <strong>Production orders could not be refreshed</strong>
        <span>{{ store.loadError }}</span>
      </div>
      <button type="button" @click="store.fetchOrders()"><RefreshCw :size="15" /> Retry</button>
    </div>
    <div v-if="store.updateError" class="error-state" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">
      <div><strong>Order status update failed</strong><span>{{ store.updateError }}</span></div>
    </div>

    <div class="table-shell">
      <div v-if="viewState === 'loading' || (store.loading && store.orders.length > 0)" class="loading-table" aria-label="Loading production orders" role="status">
        <div v-for="row in 5" :key="row" class="skeleton-row"><span></span><span></span><span></span><span></span><span></span></div>
      </div>

      <div v-else-if="viewState === 'error'" class="empty-state" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">
        <strong>Production orders are unavailable</strong>
        <p>{{ store.loadError }}</p>
        <button type="button" @click="store.fetchOrders()">Retry</button>
      </div>

      <div v-else-if="viewState === 'empty' || store.filteredOrders.length === 0" class="empty-state">
        <div class="empty-mark">0</div>
        <strong>{{ viewState === 'empty' ? 'No production orders yet' : 'No production orders found' }}</strong>
        <p>{{ viewState === 'empty' ? 'Create a production order to get started.' : 'Try changing your search or status filter.' }}</p>
        <button type="button" @click="store.clearFilters()">Clear filters</button>
      </div>

      <div v-else class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Order ID</th><th>Product Name</th><th>Quantity</th><th>Status</th><th>Due Date</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in store.paginatedOrders" :key="order.id">
              <td><button class="order-id detail-link" type="button" @click="selectedOrder = order">{{ order.id }}</button></td>
              <td><span class="product-name">{{ order.productName }}</span></td>
              <td>{{ order.quantity.toLocaleString() }}</td>
              <td><StatusBadge :status="order.status" /></td>
              <td><time :datetime="order.dueDate">{{ formatDate(order.dueDate) }}</time></td>
              <td>
                <div class="row-actions">
                  <button v-if="nextStatus(order.status)" class="action-button" type="button" :disabled="store.updatingOrderIds.has(order.id)" :aria-label="`${nextStatus(order.status).label}: ${order.id}`" @click="changeStatus(order)">
                    {{ store.updatingOrderIds.has(order.id) ? 'Updating…' : nextStatus(order.status).label }} <ArrowRight v-if="!store.updatingOrderIds.has(order.id)" :size="14" />
                  </button>
                  <button v-else class="action-button view-action" type="button" :aria-label="`View details: ${order.id}`" @click="selectedOrder = order">Details</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <footer v-if="!store.loading && store.filteredOrders.length" class="table-footer">
      <span>Showing {{ (store.page - 1) * store.pageSize + 1 }}–{{ Math.min(store.page * store.pageSize, store.filteredOrders.length) }} of {{ store.filteredOrders.length }}</span>
      <div class="pagination" aria-label="Order table pages">
        <button type="button" :disabled="store.page <= 1" aria-label="Previous page" @click="store.setPage(store.page - 1)">Previous</button>
        <span>Page {{ store.page }} of {{ store.totalPages }}</span>
        <button type="button" :disabled="store.page >= store.totalPages" aria-label="Next page" @click="store.setPage(store.page + 1)">Next</button>
      </div>
    </footer>
    <OrderDetailsModal v-if="selectedOrder" :order="selectedOrder" @close="selectedOrder = null" />
  </section>
</template>

<style scoped>
.order-section { background:var(--card);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden; }
.section-header { min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 16px;border-bottom:1px solid var(--border); }
.section-header h2 { margin:0;font-size:16px;letter-spacing:-.015em; }
.section-header p { margin:4px 0 0;color:var(--text-muted);font-size:11px; }
.error-state { margin:12px 16px 0;min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid #4a3030;border-radius:8px;background:#171111;padding:10px 12px;color:#e1b8b8; }
.error-state strong,.error-state span { display:block; }
.error-state strong { font-size:12px; }
.error-state span { margin-top:3px;font-size:11px;color:#b58e8e; }
.error-state button { display:flex;align-items:center;gap:6px;border:1px solid #543636;border-radius:7px;background:#201414;color:#e1b8b8;padding:7px 9px;font-size:11px; }
.table-shell { min-height:280px; }
.table-scroll { overflow-x:auto; }
table { width:100%;border-collapse:collapse;min-width:900px; }
th { height:40px;text-align:left;color:var(--text-muted);font-size:10px;text-transform:uppercase;letter-spacing:.08em;font-weight:700;padding:0 16px;border-bottom:1px solid var(--border); }
td { height:58px;padding:0 16px;border-bottom:1px solid #1d1d1d;color:var(--text-secondary);font-size:13px;white-space:nowrap; }
tbody tr { transition:background 180ms ease; }
tbody tr:hover { background:#141414; }
tbody tr:last-child td { border-bottom:0; }
.order-id { color:var(--text);font-weight:700;letter-spacing:.01em; }
.detail-link { border:0;background:transparent;padding:0;text-align:left; }
.detail-link:hover { color:#a0d39a; }
.product-name { color:var(--text); }
.action-button { display:inline-flex;align-items:center;gap:7px;height:32px;border:1px solid var(--border);border-radius:7px;background:#161616;color:var(--text-secondary);padding:0 9px;font-size:11px;transition:border 180ms ease,color 180ms ease,background 180ms ease; }
.action-button:hover { border-color:#3a6335;color:var(--text);background:#181c17; }
.completed-label { color:var(--text-muted);font-size:11px; }
.row-actions { display:flex;align-items:center;gap:6px; }
.view-action { min-width:62px;justify-content:center; }
.table-footer { min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:8px 16px;border-top:1px solid var(--border);color:var(--text-muted);font-size:11px; }
.pagination { display:flex;align-items:center;gap:10px; }
.pagination button { height:30px;border:1px solid var(--border);border-radius:6px;background:#151515;color:var(--text-secondary);padding:0 9px;font-size:11px; }
.pagination button:not(:disabled):hover { border-color:#3a6335;color:var(--text); }
.loading-table { padding:8px 16px 16px; }
.skeleton-row { height:58px;display:grid;grid-template-columns:1.1fr 1.7fr .7fr 1fr 1fr 1fr;align-items:center;gap:16px;border-bottom:1px solid #1d1d1d; }
.skeleton-row span { height:10px;border-radius:4px;background:linear-gradient(90deg,#171717,#202020,#171717);background-size:200% 100%;animation:skeleton 1.4s ease-in-out infinite; }
@keyframes skeleton { to { background-position:-200% 0; } }
.empty-state { min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center; }
.empty-mark { width:42px;height:42px;display:grid;place-items:center;border:1px solid var(--border);border-radius:10px;color:var(--text-muted);margin-bottom:12px; }
.empty-state strong { font-size:14px; }
.empty-state p { margin:6px 0 12px;color:var(--text-muted);font-size:12px; }
.empty-state button { height:34px;border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--text-secondary);font-size:12px;padding:0 10px; }
@media (max-width:767px) { .section-header { align-items:flex-start;flex-direction:column;padding:14px 12px; } .table-shell { min-height:260px; } th,td { padding:0 12px; } .table-footer { align-items:flex-start;flex-direction:column;padding:10px 12px; } }
</style>
