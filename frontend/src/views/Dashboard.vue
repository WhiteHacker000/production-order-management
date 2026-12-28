<script setup>
import { onMounted, ref } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import DashboardHeader from '../components/DashboardHeader.vue'
import OrderStats from '../components/OrderStats.vue'
import OrderTable from '../components/OrderTable.vue'
import OrderForm from '../components/OrderForm.vue'
import { useOrderStore } from '../stores/orderStore.js'
import { useNotificationStore } from '../stores/notificationStore.js'

const store = useOrderStore()
const notifications = useNotificationStore()
const formOpen = ref(false)
const sidebarOpen = ref(false)
const activeSection = ref('overview')

onMounted(() => store.fetchOrders())

function handleCreated() {
  formOpen.value = false
}

function handleNavigation(section) {
  if (section === 'overview') {
    activeSection.value = 'overview'
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  if (section === 'orders') {
    activeSection.value = 'orders'
    document.getElementById('orders-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }

  const messages = {
    inventory: 'Inventory Management — Coming Soon',
    analytics: 'Production Analytics — Coming Soon',
    settings: 'Settings — Coming Soon',
  }
  notifications.notify({ type: 'info', message: messages[section], dedupeKey: `dashboard:info:${section}` })
}
</script>

<template>
  <div class="app-shell">
    <Sidebar :open="sidebarOpen" :active-section="activeSection" @navigate="handleNavigation" @close="sidebarOpen=false" />
    <button v-if="sidebarOpen" class="drawer-overlay" type="button" aria-label="Close navigation" @click="sidebarOpen=false"></button>
    <main class="main-content">
      <DashboardHeader @create="formOpen=true" @menu="sidebarOpen=true" />
      <OrderStats />
      <OrderTable />
    </main>
    <OrderForm v-if="formOpen" @close="formOpen=false" @created="handleCreated" />
  </div>
</template>

<style scoped>
.main-content { min-height:100vh;margin-left:var(--sidebar-width);padding:24px 28px 32px; }
.drawer-overlay { display:none; }
@media (max-width:767px) {
  .main-content { margin-left:0;padding:14px 12px 24px; }
  .drawer-overlay { display:block;position:fixed;inset:0;z-index:25;border:0;background:rgba(0,0,0,.58); }
}
</style>
