<script setup>
import { computed } from 'vue'

const props = defineProps({
  orders: { type: Array, required: true },
})

const radius = 43
const circumference = 2 * Math.PI * radius
const values = computed(() => [
  { label: 'Pending', status: 'PENDING', color: '#777777' },
  { label: 'In progress', status: 'IN_PROGRESS', color: '#2c8f25' },
  { label: 'Completed', status: 'COMPLETED', color: '#7a9aaa' },
].map((item) => ({
  ...item,
  count: props.orders.filter((order) => order.status === item.status).length,
})))
const total = computed(() => props.orders.length)
const slices = computed(() => {
  let offset = 0
  return values.value.map((item) => {
    const length = total.value ? (item.count / total.value) * circumference : 0
    const slice = { ...item, dashArray: `${length} ${circumference - length}`, dashOffset: -offset }
    offset += length
    return slice
  })
})
</script>

<template>
  <section class="distribution-card" aria-labelledby="distribution-title">
    <div class="card-heading">
      <div>
        <h2 id="distribution-title">Status distribution</h2>
        <p>Current orders by production status</p>
      </div>
    </div>
    <div v-if="!total" class="chart-empty">Order data will appear here when available.</div>
    <div v-else class="distribution-content">
      <div class="donut">
        <svg viewBox="0 0 120 120" role="img" :aria-label="`${total} orders distributed by status`">
          <circle cx="60" cy="60" :r="radius" fill="none" stroke="#252525" stroke-width="12" />
          <circle
            v-for="slice in slices"
            :key="slice.status"
            cx="60"
            cy="60"
            :r="radius"
            fill="none"
            :stroke="slice.color"
            stroke-width="12"
            stroke-linecap="butt"
            :stroke-dasharray="slice.dashArray"
            :stroke-dashoffset="slice.dashOffset"
            transform="rotate(-90 60 60)"
          />
          <text x="60" y="58" text-anchor="middle" class="donut-total">{{ total }}</text>
          <text x="60" y="74" text-anchor="middle" class="donut-label">orders</text>
        </svg>
      </div>
      <ul class="legend">
        <li v-for="item in values" :key="item.status">
          <span class="legend-label"><i :style="{ backgroundColor:item.color }"></i>{{ item.label }}</span>
          <strong>{{ item.count }} <small>{{ total ? Math.round(item.count / total * 100) : 0 }}%</small></strong>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.distribution-card { min-height:250px;padding:18px;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);animation:card-rise 360ms ease both; }
.card-heading h2 { margin:0;font-size:15px; }
.card-heading p { margin:5px 0 0;color:var(--text-muted);font-size:11px; }
.distribution-content { min-height:178px;display:flex;align-items:center;justify-content:center;gap:24px;padding-top:8px; }
.donut { width:145px;flex-shrink:0; }
.donut svg { width:100%;overflow:visible; }
.donut-total { fill:var(--text);font-size:20px;font-weight:700; }
.donut-label { fill:var(--text-muted);font-size:9px; }
.legend { flex:1;list-style:none;padding:0;margin:0; }
.legend li,.legend-label { display:flex;align-items:center; }
.legend li { justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #1d1d1d;color:var(--text-secondary);font-size:11px; }
.legend li:last-child { border-bottom:0; }
.legend-label { gap:8px; }
.legend i { width:7px;height:7px;border-radius:50%; }
.legend strong { color:var(--text);font-size:12px; }
.legend small { margin-left:4px;color:var(--text-muted);font-size:10px;font-weight:400; }
.chart-empty { min-height:180px;display:grid;place-items:center;color:var(--text-muted);font-size:12px;text-align:center; }
@media (max-width:767px) { .distribution-content { gap:8px; } .donut { width:125px; } }
</style>
