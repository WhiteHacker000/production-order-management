<script setup>
import { ChartNoAxesCombined, ClipboardList, LayoutDashboard, Settings, X } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'

defineProps({
  open: Boolean,
  activeSection: { type: String, default: 'overview' },
})
const emit = defineEmits(['close'])

const items = [
  { label: 'Overview', to: '/overview', icon: LayoutDashboard },
  { label: 'Production Orders', to: '/orders', icon: ClipboardList },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
]

function closeOnMobile() {
  if (window.matchMedia('(max-width: 767px)').matches) emit('close')
}
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar--open': open }" aria-label="Primary navigation" @keydown.esc.stop.prevent="emit('close', 'escape')">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><span></span></div>
      <div>
        <strong>SuDu AI</strong>
        <small>Manufacturing</small>
      </div>
      <button class="sidebar-close" type="button" aria-label="Close navigation" @click="$emit('close', 'button')">
        <X :size="18" />
      </button>
    </div>

    <nav aria-label="Workspace navigation">
      <p class="nav-label">Workspace</p>
      <RouterLink
        v-for="item in items"
        :key="item.label"
        :to="item.to"
        @click="closeOnMobile"
      >
        <component :is="item.icon" :size="18" stroke-width="1.8" />
        <span>{{ item.label }}</span>
        <span class="active-dot" aria-hidden="true"></span>
      </RouterLink>
    </nav>

    <div class="system-nav">
      <p class="nav-label">System</p>
      <RouterLink class="settings" aria-label="Settings" to="/settings" @click="closeOnMobile">
        <Settings :size="18" stroke-width="1.8" />
        <span>Settings</span>
        <span class="active-dot" aria-hidden="true"></span>
      </RouterLink>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: fixed; inset: 0 auto 0 0; z-index: 30;
  width: var(--sidebar-width); display: flex; flex-direction: column;
  padding: 22px 14px 18px; background: rgba(8,8,8,.88); border-right: 1px solid var(--glass-border);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: 12px 0 34px rgba(0,0,0,.18);
}
.brand { height: 52px; display: flex; align-items: center; gap: 10px; padding: 0 8px; }
.brand-mark { width: 34px; height: 34px; border: 1px solid #303030; border-radius: 9px; display:grid; place-items:center; }
.brand-mark span { width: 12px; height: 12px; border: 2px solid var(--green-bright); border-radius:3px; transform: rotate(45deg); box-shadow: 0 0 12px var(--green-glow); }
.brand strong { display:block; font-size:14px; letter-spacing:.1px; }
.brand small { display:block; margin-top:3px; color:var(--text-muted); font-size:10px; text-transform:uppercase; letter-spacing:.12em; }
.sidebar-close { display:none; margin-left:auto; }
nav { margin-top:26px; }
.nav-label { margin:0 10px 8px; color:var(--text-muted); font-size:10px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; }
nav a, .settings {
  width:100%; height:42px; display:flex; align-items:center; gap:11px;
  color:var(--text-secondary); text-align:left; text-decoration:none; border:0; border-radius:8px;
  background:transparent; padding:0 10px; margin:2px 0; transition:color 180ms ease, background 180ms ease, transform 160ms ease;
}
nav a:hover, .settings:hover { color:var(--text); background:rgba(255,255,255,.045);transform:translateX(2px); }
nav a.router-link-active, .settings.router-link-active { color:var(--text); background:rgba(44,143,37,.12);box-shadow:inset 2px 0 var(--green); }
.active-dot { opacity:0; }
.router-link-active .active-dot { opacity:1; }
.active-dot { margin-left:auto; width:5px; height:5px; border-radius:50%; background:var(--green-bright); box-shadow:0 0 8px var(--green-glow); }
.system-nav { margin-top:auto; }
.system-nav .nav-label { margin-bottom:8px; }
.settings { margin-top:0; }
@media (max-width:767px) {
  .sidebar { visibility:hidden;transform:translateX(-100%);transition:transform 180ms ease,visibility 0s linear 180ms;box-shadow:12px 0 30px rgba(0,0,0,.5); }
  .sidebar--open { visibility:visible;transform:translateX(0);transition:transform 180ms ease; }
  .sidebar-close { display:grid; width:34px; height:34px; place-items:center; background:transparent; color:var(--text-secondary); border:1px solid var(--border); border-radius:8px; }
}
</style>
