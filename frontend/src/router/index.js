import { createRouter, createWebHistory } from 'vue-router'
import { getDefaultRoute } from '../composables/usePreferences.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: getDefaultRoute },
    {
      path: '/overview',
      name: 'overview',
      component: () => import('../views/Overview.vue'),
      meta: {
        title: 'Production Overview',
        subtitle: 'A clear view of your production operation.',
      },
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('../views/ProductionOrders.vue'),
      meta: {
        title: 'Production Orders',
        subtitle: 'Track and manage production work.',
        createOrder: true,
      },
    },
    {
      path: '/analytics',
      name: 'analytics',
      component: () => import('../views/Analytics.vue'),
      meta: {
        title: 'Production Analytics',
        subtitle: 'Insights calculated from your production orders.',
      },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../views/Settings.vue'),
      meta: {
        title: 'Settings',
        subtitle: 'Configure local application preferences.',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFound.vue'),
      meta: { title: 'Page not found', subtitle: 'This destination is unavailable.' },
    },
  ],
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

export default router
