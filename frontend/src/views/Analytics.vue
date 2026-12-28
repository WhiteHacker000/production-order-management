<script setup>
import { computed } from 'vue'
import { AlertTriangle, Activity, Boxes, ChartNoAxesCombined } from 'lucide-vue-next'
import StatusDistribution from '../components/StatusDistribution.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { useOrderStore } from '../stores/orderStore.js'
import { calculateActiveWorkload, calculateMonthlyTrend, calculateOverdueOrders, calculateProductDistribution } from '../utils/orderAnalytics.js'
import { getDataViewState } from '../utils/dataViewState.js'
import { contextualErrorA11yProps } from '../utils/notificationA11y.js'
import { preferences } from '../composables/usePreferences.js'

const store = useOrderStore()
const viewState = computed(() => getDataViewState({
  loading: store.loading,
  error: store.loadError,
  hasData: store.orders.length > 0,
}))
const trend = computed(() => calculateMonthlyTrend(store.orders))

const trendPoints = computed(() => {
  if (!trend.value.length) return []
  const max = Math.max(1, ...trend.value.map((item) => item.count))
  const left = 44
  const right = 610
  const top = 18
  const bottom = 178
  return trend.value.map((item, index) => ({
    ...item,
    x: trend.value.length === 1
      ? (left + right) / 2
      : left + (index / (trend.value.length - 1)) * (right - left),
    y: bottom - (item.count / max) * (bottom - top),
    label: new Intl.DateTimeFormat('en-MY', { month: 'short', year: '2-digit', timeZone: 'UTC' })
      .format(new Date(`${item.month}-01T00:00:00Z`)),
  }))
})

const trendLine = computed(() => trendPoints.value.map((point) => `${point.x},${point.y}`).join(' '))
const workloadByProduct = computed(() => calculateActiveWorkload(store.orders))
const workloadMax = computed(() => Math.max(1, ...workloadByProduct.value.map((item) => item.quantity)))
const productDistribution = computed(() => calculateProductDistribution(store.orders))
const productMax = computed(() => Math.max(1, ...productDistribution.value.map((item) => item.count)))
const overdueOrders = computed(() => store.overdueOrders)
const activeQuantity = computed(() => store.orders
  .filter((order) => order.status !== 'COMPLETED')
  .reduce((sum, order) => sum + order.quantity, 0))

function formatDueDate(value) {
  return new Intl.DateTimeFormat('en-MY', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date(`${value}T00:00:00`))
}
</script>

<template>
  <div class="analytics-page">
    <div v-if="store.loadError && store.orders.length" class="page-error" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">
      <strong>Production data could not be refreshed.</strong>
      <span>{{ store.loadError }}</span>
      <button type="button" @click="store.fetchOrders()">Retry</button>
    </div>
    <div v-if="viewState === 'loading'" class="loading-panel" role="status">Loading production analytics…</div>
    <div v-else-if="viewState === 'error'" class="empty-panel" v-bind="contextualErrorA11yProps(preferences.notificationsEnabled)">
      <strong>Production analytics are unavailable</strong>
      <p>{{ store.loadError }}</p>
      <button type="button" @click="store.fetchOrders()">Retry</button>
    </div>
    <div v-else-if="viewState === 'empty'" class="empty-panel">
      <ChartNoAxesCombined :size="22" />
      <strong>No analytics available yet</strong>
      <p>Production insights will appear after orders are recorded.</p>
    </div>
    <template v-else>
      <section class="summary-strip" aria-label="Analytics summary">
        <div><Activity :size="17" /><span>Orders analyzed</span><strong>{{ store.totalOrders }}</strong></div>
        <div><Boxes :size="17" /><span>Active units</span><strong>{{ activeQuantity.toLocaleString() }}</strong></div>
        <div><AlertTriangle :size="17" /><span>Overdue open orders</span><strong>{{ overdueOrders.length }}</strong></div>
      </section>

      <div class="analytics-grid">
        <StatusDistribution :orders="store.orders" />

        <section class="chart-card trend-card" aria-labelledby="trend-heading">
          <div class="chart-heading">
            <div class="chart-icon"><ChartNoAxesCombined :size="16" /></div>
            <div><h2 id="trend-heading">Order creation trend</h2><p>Orders grouped by their recorded creation month</p></div>
          </div>
          <div v-if="!trendPoints.length" class="chart-empty">Creation timestamps are not available for this data source.</div>
          <div v-else class="trend-chart">
            <svg viewBox="0 0 640 220" role="img" aria-label="Line chart of production orders created per month">
              <line v-for="line in [38, 82, 126, 178]" :key="line" x1="44" :y1="line" x2="610" :y2="line" class="grid-line" />
              <polyline :points="trendLine" fill="none" stroke="#39c52f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
              <g v-for="point in trendPoints" :key="point.month">
                <circle :cx="point.x" :cy="point.y" r="4" fill="#111" stroke="#39c52f" stroke-width="2" />
                <text :x="point.x" y="205" text-anchor="middle" class="axis-label">{{ point.label }}</text>
                <text :x="point.x" :y="point.y - 10" text-anchor="middle" class="point-label">{{ point.count }}</text>
              </g>
            </svg>
          </div>
        </section>

        <section class="chart-card" aria-labelledby="workload-heading">
          <div class="chart-heading">
            <div class="chart-icon"><Boxes :size="16" /></div>
            <div><h2 id="workload-heading">Active production workload</h2><p>Open units by product</p></div>
          </div>
          <div v-if="!workloadByProduct.length" class="chart-empty">No active production workload.</div>
          <ul v-else class="bar-list">
            <li v-for="item in workloadByProduct" :key="item.productName">
              <div class="bar-label"><span>{{ item.productName }}</span><strong>{{ item.quantity.toLocaleString() }}</strong></div>
              <div class="bar-track" role="progressbar" :aria-label="`${item.productName} active units`" :aria-valuenow="item.quantity" :aria-valuemax="workloadMax">
                <span class="workload-bar" :style="{ width:`${item.quantity / workloadMax * 100}%` }"></span>
              </div>
            </li>
          </ul>
        </section>

        <section class="chart-card" aria-labelledby="products-heading">
          <div class="chart-heading">
            <div class="chart-icon"><Boxes :size="16" /></div>
            <div><h2 id="products-heading">Product distribution</h2><p>Order count by product name</p></div>
          </div>
          <div v-if="!productDistribution.length" class="chart-empty">Product distribution will appear here when orders are available.</div>
          <ul v-else class="bar-list">
            <li v-for="item in productDistribution" :key="item.productName">
              <div class="bar-label"><span>{{ item.productName }}</span><strong>{{ item.count }}</strong></div>
              <div class="bar-track" role="progressbar" :aria-label="`${item.productName} order count`" :aria-valuenow="item.count" :aria-valuemax="productMax">
                <span class="product-bar" :style="{ width:`${item.count / productMax * 100}%` }"></span>
              </div>
            </li>
          </ul>
        </section>

        <section class="chart-card overdue-card" aria-labelledby="overdue-heading">
          <div class="chart-heading">
            <div class="chart-icon overdue-icon"><AlertTriangle :size="16" /></div>
            <div><h2 id="overdue-heading">Overdue analysis</h2><p>Past due date and not completed</p></div>
            <strong class="overdue-count">{{ overdueOrders.length }}</strong>
          </div>
          <div v-if="!overdueOrders.length" class="chart-empty">No overdue open orders.</div>
          <ul v-else class="overdue-list">
            <li v-for="order in overdueOrders.slice(0, 8)" :key="order.id">
              <div><strong>{{ order.productName }}</strong><span>{{ order.id }} · Due {{ formatDueDate(order.dueDate) }}</span></div>
              <StatusBadge :status="order.status" />
            </li>
          </ul>
          <p v-if="overdueOrders.length > 8" class="more-overdue">And {{ overdueOrders.length - 8 }} more overdue orders</p>
        </section>
      </div>
      <p class="analytics-note">All figures are derived from the production order records. Completion timing is not available in the current data model.</p>
    </template>
  </div>
</template>

<style scoped>
.analytics-page { padding-top:18px; }
.summary-strip { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px; }
.summary-strip div { min-height:64px;display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:8px;padding:12px 14px;background:var(--card);border:1px solid var(--border);border-radius:9px;color:var(--text-secondary); }
.summary-strip svg { color:var(--text-muted); }
.summary-strip span { font-size:11px; }
.summary-strip strong { color:var(--text);font-size:17px; }
.analytics-grid { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px; }
.chart-card { min-width:0;min-height:250px;padding:18px;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);animation:card-rise 360ms ease both; }
.trend-card { grid-column:span 2; }
.chart-heading { min-height:34px;display:flex;align-items:center;gap:10px; }
.chart-icon { width:30px;height:30px;display:grid;place-items:center;flex-shrink:0;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text-secondary); }
.chart-heading h2 { margin:0;font-size:14px; }
.chart-heading p { margin:4px 0 0;color:var(--text-muted);font-size:11px; }
.trend-chart { margin-top:10px; }
.trend-chart svg { display:block;width:100%;height:auto; }
.grid-line { stroke:#252525;stroke-width:1; }
.axis-label { fill:var(--text-muted);font-size:10px; }
.point-label { fill:var(--text-secondary);font-size:10px; }
.bar-list,.overdue-list { list-style:none;padding:14px 0 0;margin:0; }
.bar-list li { margin-bottom:13px; }
.bar-label { display:flex;justify-content:space-between;gap:12px;margin-bottom:6px;color:var(--text-secondary);font-size:11px; }
.bar-label span { overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.bar-label strong { color:var(--text);font-size:11px; }
.bar-track { height:6px;overflow:hidden;border-radius:99px;background:#252525; }
.bar-track span { display:block;height:100%;min-width:2px;border-radius:inherit; }
.workload-bar { background:var(--green); }
.product-bar { background:#687d88; }
.overdue-icon { color:#d27c76;border-color:rgba(210,124,118,.22); }
.overdue-count { margin-left:auto;border:1px solid #4a3030;border-radius:99px;padding:4px 8px;color:#dc918b;font-size:12px; }
.overdue-list { max-height:218px;overflow:auto; }
.overdue-list li { display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;padding:8px 0;border-top:1px solid #1d1d1d; }
.overdue-list li div { min-width:0; }
.overdue-list li strong,.overdue-list li span { display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.overdue-list li strong { color:var(--text);font-size:11px;font-weight:600; }
.overdue-list li span { margin-top:4px;color:var(--text-muted);font-size:10px; }
.chart-empty { min-height:170px;display:grid;place-items:center;color:var(--text-muted);font-size:11px;text-align:center; }
.more-overdue { margin:7px 0 0;color:var(--text-muted);font-size:10px; }
.analytics-note { margin:12px 2px 0;color:var(--text-muted);font-size:10px; }
.page-error { display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:10px 12px;border:1px solid #4a3030;border-radius:8px;background:#171111;color:#e1b8b8;font-size:11px; }
.page-error span { color:#b58e8e; }
.page-error button { margin-left:auto;border:1px solid #543636;border-radius:6px;background:#201414;color:#e1b8b8;padding:6px 9px; }
.loading-panel,.empty-panel { min-height:240px;display:grid;place-items:center;align-content:center;gap:9px;margin-top:18px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card);color:var(--text-secondary);font-size:12px; }
.empty-panel strong { color:var(--text);font-size:14px; }
.empty-panel p { margin:0;color:var(--text-muted); }
.empty-panel button { border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--text-secondary);padding:7px 10px;font-size:11px; }
@media (max-width:900px) { .analytics-grid { grid-template-columns:1fr; } .trend-card { grid-column:auto; } }
@media (max-width:767px) { .analytics-page { padding-top:12px; } .summary-strip { grid-template-columns:1fr;gap:8px; } .summary-strip div { min-height:54px; } .chart-card { min-height:220px;padding:14px; } }
</style>
