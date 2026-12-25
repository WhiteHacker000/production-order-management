<script setup>
import { useOrderStore } from '../stores/orderStore.js'
import { ClipboardList, Clock3, Cog, CircleCheck } from 'lucide-vue-next'
import StatCard from './StatCard.vue'

const store = useOrderStore()
const cards = [
  { label:'Total Orders', get value(){ return store.totalOrders }, icon:ClipboardList },
  { label:'Pending Orders', get value(){ return store.pendingOrders }, icon:Clock3 },
  { label:'In Progress', get value(){ return store.inProgressOrders }, icon:Cog, tone:'progress' },
  { label:'Completed', get value(){ return store.completedOrders }, icon:CircleCheck },
]
</script>

<template>
  <section class="stats" aria-label="Production order statistics">
    <StatCard v-for="card in cards" :key="card.label" :label="card.label" :value="card.value" :icon="card.icon" :tone="card.tone" />
  </section>
</template>

<style scoped>
.stats { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0 18px; }
@media (max-width:1023px) { .stats { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:767px) { .stats { grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px; } }
</style>
