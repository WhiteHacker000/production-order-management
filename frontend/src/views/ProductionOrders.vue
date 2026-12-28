<script setup>
import OrderTable from '../components/OrderTable.vue'
import { useOrderStore } from '../stores/orderStore.js'

const store = useOrderStore()
</script>

<template>
  <section class="orders-page">
    <div class="page-intro">
      <div>
        <h2>Manage production work</h2>
        <p>Search orders, review due dates, and advance work through production.</p>
      </div>
      <div class="order-total">{{ store.totalOrders }} <span>total orders</span></div>
    </div>
    <OrderTable />
  </section>
</template>

<style scoped>
.orders-page { padding-top:18px; }
.page-intro { display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:12px; }
.page-intro h2 { margin:0;font-size:16px; }
.page-intro p { margin:5px 0 0;color:var(--text-secondary);font-size:12px; }
.order-total { color:var(--text);font-size:15px;font-weight:700; }
.order-total span { color:var(--text-muted);font-size:11px;font-weight:400; }
@media (max-width:767px) { .orders-page { padding-top:12px; } }
</style>
