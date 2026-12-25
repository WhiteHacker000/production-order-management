<script setup>
import { LayoutDashboard, ClipboardList, Boxes, ChartNoAxesCombined, Settings, X } from 'lucide-vue-next'

defineProps({
  open: Boolean,
  activeSection: { type: String, default: 'overview' },
})
const emit = defineEmits(['close', 'navigate'])

const items = [
  { label: 'Overview', section: 'overview', icon: LayoutDashboard },
  { label: 'Production Orders', section: 'orders', icon: ClipboardList },
  { label: 'Inventory', section: 'inventory', icon: Boxes, placeholder: true },
  { label: 'Analytics', section: 'analytics', icon: ChartNoAxesCombined, placeholder: true },
]

function navigate(section) {
  emit('navigate', section)
  if (window.matchMedia('(max-width: 767px)').matches) emit('close')
}
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar--open': open }" aria-label="Primary navigation">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><span></span></div>
      <div>
        <strong>SuDu AI</strong>
        <small>Manufacturing</small>
      </div>
      <button class="sidebar-close" type="button" aria-label="Close navigation" @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>

    <nav>
      <p class="nav-label">Workspace</p>
      <button
        v-for="item in items"
        :key="item.label"
        type="button"
        :class="{ active: activeSection === item.section, placeholder: item.placeholder }"
        :aria-current="activeSection === item.section ? 'page' : undefined"
        @click="navigate(item.section)"
      >
        <component :is="item.icon" :size="18" stroke-width="1.8" />
        <span>{{ item.label }}</span>
        <span v-if="activeSection === item.section" class="active-dot" aria-hidden="true"></span>
      </button>
    </nav>

    <button class="settings" type="button" @click="navigate('settings')">
      <Settings :size="18" stroke-width="1.8" />
      <span>Settings</span>
      <span v-if="activeSection === 'settings'" class="active-dot" aria-hidden="true"></span>
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  position: fixed; inset: 0 auto 0 0; z-index: 30;
  width: var(--sidebar-width); display: flex; flex-direction: column;
  padding: 22px 14px 18px; background: var(--sidebar); border-right: 1px solid var(--border);
}
.brand { height: 52px; display: flex; align-items: center; gap: 10px; padding: 0 8px; }
.brand-mark { width: 34px; height: 34px; border: 1px solid #303030; border-radius: 9px; display:grid; place-items:center; }
.brand-mark span { width: 12px; height: 12px; border: 2px solid var(--green-bright); border-radius:3px; transform: rotate(45deg); box-shadow: 0 0 12px var(--green-glow); }
.brand strong { display:block; font-size:14px; letter-spacing:.1px; }
.brand small { display:block; margin-top:3px; color:var(--text-muted); font-size:10px; text-transform:uppercase; letter-spacing:.12em; }
.sidebar-close { display:none; margin-left:auto; }
nav { margin-top:26px; }
.nav-label { margin:0 10px 8px; color:var(--text-muted); font-size:10px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; }
nav button, .settings {
  width:100%; height:42px; display:flex; align-items:center; gap:11px;
  color:var(--text-secondary); text-align:left; border:0; border-radius:8px;
  background:transparent; padding:0 10px; margin:2px 0; transition:color 180ms ease, background 180ms ease;
}
nav button:hover, .settings:hover { color:var(--text); background:#101010; }
nav button.active, .settings.active { color:var(--text); background:#141414; }
.active-dot { margin-left:auto; width:5px; height:5px; border-radius:50%; background:var(--green-bright); box-shadow:0 0 8px var(--green-glow); }
.placeholder { opacity:.72; }
.settings { margin-top:auto; }
@media (max-width:767px) {
  .sidebar { transform:translateX(-100%); transition:transform 180ms ease; box-shadow:12px 0 30px rgba(0,0,0,.5); }
  .sidebar--open { transform:translateX(0); }
  .sidebar-close { display:grid; width:34px; height:34px; place-items:center; background:transparent; color:var(--text-secondary); border:1px solid var(--border); border-radius:8px; }
}
</style>
