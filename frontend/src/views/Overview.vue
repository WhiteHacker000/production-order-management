<script setup>
import { computed } from 'vue'
import { ArrowRight, CalendarClock, Clock3 } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import OrderStats from '../components/OrderStats.vue'
import StatusBadge from '../components/StatusBadge.vue'
import StatusDistribution from '../components/StatusDistribution.vue'
import { useOrderStore } from '../stores/orderStore.js'
import { getDataViewState } from '../utils/dataViewState.js'
import { contextualErrorA11yProps } from '../utils/notificationA11y.js'
import { preferences } from '../composables/usePreferences.js'

const store = useOrderStore()
const viewState = computed(() => getDataViewState({
  loading: store.loading,
  error: store.loadError,
  hasData: store.orders.length > 0,
}))
const today = computed(() => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
})
const recentOrders = computed(() => [...store.orders]
  .filter((order) => order.createdAt)
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  .slice(0, 5))
const upcomingOrders = computed(() => [...store.orders]
  .filter((order) => order.status !== 'COMPLETED' && order.dueDate >= today.value)
  .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  .slice(0, 5))

function formatDate(value) {
  return new Intl.DateTimeFormat('en-MY', { day: '2-digit', month: 'short' })
    .format(new Date(`${value.slice(0, 10)}T00:00:00`))
}

function formatTimestamp(value) {
  return new Intl.DateTimeFormat('en-MY', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    .format(new Date(value))
}
</script>

<template>
  <div class="overview-page">
    <div v-if="store.loadError" class="page-error" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">
      <strong>Production data could not be refreshed.</strong>
      <span>{{ store.loadError }}</span>
      <button type="button" @click="store.fetchOrders()">Retry</button>
    </div>

    <div v-if="viewState === 'loading'" class="overview-skeleton" role="status" aria-label="Loading production overview">
      <div v-for="item in 5" :key="item"></div>
    </div>
    <OrderStats v-else-if="viewState === 'ready'" />

    <div v-if="store.orders.length" class="overview-grid">
      <section class="activity-card" aria-labelledby="recent-activity-title">
        <div class="section-heading">
          <div class="heading-icon"><Clock3 :size="16" /></div>
          <div>
            <h2 id="recent-activity-title">Recent production activity</h2>
            <p>Recently created order records</p>
          </div>
          <RouterLink to="/orders" class="text-link">View orders <ArrowRight :size="14" /></RouterLink>
        </div>
        <ul v-if="recentOrders.length" class="activity-list">
          <li v-for="order in recentOrders" :key="order.id">
            <span class="activity-marker" aria-hidden="true"></span>
            <div class="activity-copy">
              <strong>{{ order.productName }}</strong>
              <span>{{ order.id }} · {{ formatTimestamp(order.createdAt) }}</span>
            </div>
            <StatusBadge :status="order.status" />
          </li>
        </ul>
        <div v-else class="panel-empty">Creation timestamps are not available for this data source.</div>
      </section>

      <StatusDistribution :orders="store.orders" />

      <section class="deadlines-card" aria-labelledby="deadlines-title">
        <div class="section-heading">
          <div class="heading-icon"><CalendarClock :size="16" /></div>
          <div>
            <h2 id="deadlines-title">Upcoming deadlines</h2>
            <p>Open orders due next</p>
          </div>
          <span class="heading-count">{{ upcomingOrders.length }}</span>
        </div>
        <ul v-if="upcomingOrders.length" class="deadline-list">
          <li v-for="order in upcomingOrders" :key="order.id">
            <div class="deadline-date">{{ formatDate(order.dueDate) }}</div>
            <div class="activity-copy">
              <strong>{{ order.productName }}</strong>
              <span>{{ order.id }} · {{ order.quantity.toLocaleString() }} units</span>
            </div>
            <StatusBadge :status="order.status" />
          </li>
        </ul>
        <div v-else class="panel-empty">No upcoming open-order deadlines.</div>
      </section>
    </div>
    <div v-else-if="viewState === 'empty'" class="page-empty">
      <strong>No production data yet</strong>
      <p>Orders will appear in the overview after they are created.</p>
      <RouterLink to="/orders">Go to Production Orders</RouterLink>
    </div>
    <div v-else-if="viewState === 'error'" class="page-empty" role="group" aria-live="off">
      <strong>Production overview is unavailable</strong>
      <p>Retry the request to load production data.</p>
      <button type="button" @click="store.fetchOrders()">Retry</button>
    </div>
  </div>
</template>

<style scoped>
.overview-page { display:flex;flex-direction:column;gap:0; }
.overview-grid { display:grid;grid-template-columns:minmax(0,1.35fr) minmax(320px,.9fr);gap:14px; }
.activity-card,.deadlines-card { min-width:0;padding:18px;background:var(--card);border:1px solid var(--border);border-radius:var(--radius); }
.section-heading { display:flex;align-items:center;gap:10px;min-height:36px; }
.heading-icon { width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text-secondary); }
.section-heading h2 { margin:0;font-size:14px; }
.section-heading p { margin:4px 0 0;color:var(--text-muted);font-size:11px; }
.text-link { display:flex;align-items:center;gap:5px;margin-left:auto;color:var(--text-secondary);font-size:11px;text-decoration:none;white-space:nowrap; }
.text-link:hover { color:var(--text); }
.heading-count { margin-left:auto;border:1px solid var(--border);border-radius:99px;color:var(--text-secondary);font-size:11px;padding:4px 8px; }
.activity-list,.deadline-list { list-style:none;padding:8px 0 0;margin:8px 0 0; }
.activity-list li,.deadline-list li { min-height:58px;display:flex;align-items:center;gap:11px;border-top:1px solid #1d1d1d; }
.activity-marker { width:7px;height:7px;flex-shrink:0;border-radius:50%;background:var(--green);box-shadow:0 0 9px var(--green-glow); }
.activity-copy { min-width:0;flex:1; }
.activity-copy strong,.activity-copy span { display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.activity-copy strong { color:var(--text);font-size:12px;font-weight:600; }
.activity-copy span { margin-top:4px;color:var(--text-muted);font-size:10px; }
.deadline-date { width:46px;flex-shrink:0;color:var(--text-secondary);font-size:11px;font-weight:700; }
.panel-empty { min-height:130px;display:grid;place-items:center;color:var(--text-muted);font-size:11px;text-align:center; }
.page-empty { margin-top:18px;padding:42px;text-align:center;border:1px solid var(--border);border-radius:var(--radius);background:var(--card); }
.page-empty strong { font-size:15px; }
.page-empty p { color:var(--text-secondary);font-size:12px; }
.page-empty a { color:#9cc995;font-size:12px; }
.page-empty button { border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--text-secondary);padding:7px 10px;font-size:11px; }
.page-error { display:flex;align-items:center;gap:12px;margin-top:12px;padding:10px 12px;border:1px solid #4a3030;border-radius:8px;background:#171111;color:#e1b8b8;font-size:11px; }
.page-error span { color:#b58e8e; }
.page-error button { margin-left:auto;border:1px solid #543636;border-radius:6px;background:#201414;color:#e1b8b8;padding:6px 9px; }
.overview-skeleton { display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:18px 0; }
.overview-skeleton div { height:118px;border:1px solid var(--border);border-radius:var(--radius);background:linear-gradient(90deg,#111,#1a1a1a,#111);background-size:200% 100%;animation:shimmer 1.4s infinite; }
@keyframes shimmer { to { background-position:-200% 0; } }
@media (max-width:960px) { .overview-grid { grid-template-columns:1fr 1fr; } .activity-card { grid-column:1 / -1; } }
@media (max-width:900px) { .overview-grid { grid-template-columns:1fr; } .activity-card { grid-column:auto; } }
@media (max-width:767px) { .overview-grid { grid-template-columns:1fr; } .activity-card { grid-column:auto; } .overview-skeleton { grid-template-columns:repeat(2,1fr);gap:8px; } .activity-card,.deadlines-card { padding:14px; } }
</style>
