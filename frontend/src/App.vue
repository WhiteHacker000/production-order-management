<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import DashboardHeader from './components/DashboardHeader.vue'
import OrderForm from './components/OrderForm.vue'
import ToastNotification from './components/ToastNotification.vue'
import { useOrderStore } from './stores/orderStore.js'
import { preferences } from './composables/usePreferences.js'

const route = useRoute()
const orderStore = useOrderStore()
const mainContent = ref(null)
const sidebarOpen = ref(false)
const sidebarTrigger = ref(null)
const formOpen = ref(false)

const pageTitle = computed(() => route.meta.title || 'Production Management')
const pageSubtitle = computed(() => route.meta.subtitle || '')
const showCreateOrder = computed(() => route.meta.createOrder === true)

onMounted(() => {
  orderStore.fetchOrders()
  document.documentElement.dataset.tableDensity = preferences.tableDensity
  document.addEventListener('keydown', onGlobalKeydown)
})

watch(
  () => preferences.tableDensity,
  (density) => {
    document.documentElement.dataset.tableDensity = density
  },
)

watch(
  () => route.fullPath,
  () => {
    const cameFromOpenSidebar = sidebarOpen.value
    sidebarOpen.value = false
    formOpen.value = false
    if (cameFromOpenSidebar) nextTick(() => mainContent.value?.focus())
  },
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onGlobalKeydown)
})

function onGlobalKeydown(event) {
  if (event.key === 'Escape' && sidebarOpen.value) closeSidebar('escape')
}

function openSidebar(event) {
  sidebarTrigger.value = event.currentTarget
  sidebarOpen.value = true
  nextTick(() => document.querySelector('.sidebar--open nav a')?.focus())
}

function closeSidebar(reason) {
  sidebarOpen.value = false
  if (reason === 'escape' || reason === 'button') {
    nextTick(() => sidebarTrigger.value?.focus())
  }
}
</script>

<template>
  <div class="app-shell">
    <Sidebar :open="sidebarOpen" @close="closeSidebar" />
    <button
      v-if="sidebarOpen"
      class="drawer-overlay"
      type="button"
      aria-label="Close navigation"
      @click="closeSidebar()"
    ></button>
    <main ref="mainContent" class="main-content" tabindex="-1">
      <DashboardHeader
        :title="pageTitle"
        :subtitle="pageSubtitle"
        :show-create-order="showCreateOrder"
        @create="formOpen = true"
        @menu="openSidebar"
      />
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.name" />
        </Transition>
      </RouterView>
    </main>
    <OrderForm
      v-if="formOpen"
      @close="formOpen = false"
      @created="formOpen = false"
    />
    <ToastNotification />
  </div>
</template>

<style>
.app-shell { min-height:100vh; }
.main-content { min-height:100vh;margin-left:var(--sidebar-width);padding:24px 28px 32px; }
.drawer-overlay { display:none; }
@media (max-width:767px) {
  .main-content { margin-left:0;padding:14px 12px 24px; }
  .drawer-overlay { display:block;position:fixed;inset:0;z-index:25;border:0;background:rgba(0,0,0,.58); }
}
</style>
