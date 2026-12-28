<script setup>
import { useOrderStore } from '../stores/orderStore.js'
import { AlertTriangle, ClipboardList, Clock3, Cog, CircleCheck } from 'lucide-vue-next'
import StatCard from './StatCard.vue'

const store = useOrderStore()
const cards = [
  { label:'Total Orders', get value(){ return store.totalOrders }, icon:ClipboardList },
  { label:'Pending Orders', get value(){ return store.pendingOrders }, icon:Clock3 },
  { label:'In Progress', get value(){ return store.inProgressOrders }, icon:Cog, tone:'progress' },
  { label:'Completed', get value(){ return store.completedOrders }, icon:CircleCheck },
  { label:'Overdue', get value(){ return store.overdueOrders.length }, icon:AlertTriangle, tone:'overdue' },
]
</script>

<template>
  <section class="stats" aria-label="Production order statistics">
    <StatCard v-for="card in cards" :key="card.label" :label="card.label" :value="card.value" :icon="card.icon" :tone="card.tone" />
  </section>
</template>

<style scoped>
.stats { display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:18px 0 18px; }
.stats :deep(.stat-card:nth-child(2)) { animation-delay:35ms; }
.stats :deep(.stat-card:nth-child(3)) { animation-delay:70ms; }
.stats :deep(.stat-card:nth-child(4)) { animation-delay:105ms; }
.stats :deep(.stat-card:nth-child(5)) { animation-delay:140ms; }
.stats :deep(.stat-card.overdue .stat-icon) { color:#d27c76;border-color:rgba(210,124,118,.2); }
@media (max-width:1023px) { .stats { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:767px) { .stats { grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px; } }
</style>
