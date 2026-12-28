<script setup>
import { Menu, Plus } from 'lucide-vue-next'
defineEmits(['create', 'menu'])
defineProps({
  title: { type:String, default:'Production Overview' },
  subtitle: { type:String, default:'Monitor and manage manufacturing operations.' },
  showCreateOrder: { type:Boolean, default:false },
})

const today = new Intl.DateTimeFormat('en-MY', { weekday:'short', day:'2-digit', month:'short', year:'numeric' }).format(new Date())
</script>

<template>
  <header class="dashboard-header">
    <div class="title-row">
      <button class="menu-button" type="button" aria-label="Open navigation" @click="$emit('menu')"><Menu :size="20" /></button>
      <div>
        <p class="eyebrow">Operations</p>
        <h1>{{ title }}</h1>
        <p class="subtitle">{{ subtitle }}</p>
      </div>
    </div>
    <div class="header-actions">
      <time :datetime="new Date().toISOString().slice(0,10)">{{ today }}</time>
      <button v-if="showCreateOrder" class="primary-button" type="button" @click="$emit('create')">
        <Plus :size="17" stroke-width="2" />
        Create Production Order
      </button>
    </div>
  </header>
</template>

<style scoped>
.dashboard-header { min-height:82px; display:flex; align-items:center; justify-content:space-between; gap:24px;padding:12px 16px;margin:0 0 10px;border:1px solid var(--glass-border);border-radius:var(--radius);background:var(--glass-surface);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 30px rgba(0,0,0,.16); }
.title-row { display:flex; align-items:center; gap:12px; }
.menu-button { display:none; }
.eyebrow { display:none; }
h1 { margin:0; font-size:26px; line-height:1.15; letter-spacing:-.035em; }
.subtitle { margin:7px 0 0; color:var(--text-secondary); font-size:13px; }
.header-actions { display:flex; align-items:center; gap:18px; }
time { color:var(--text-secondary); font-size:12px; white-space:nowrap; }
.primary-button {
  min-height:40px; display:flex; align-items:center; gap:8px; border:1px solid rgba(57,197,47,.48);
  border-radius:8px; background:var(--green); color:#fff; padding:0 14px; font-weight:700; font-size:13px;
  box-shadow:0 5px 16px rgba(44,143,37,.12); transition:background 180ms ease,border 180ms ease,transform 150ms ease;
}
.primary-button:hover { background:#338d2e; border-color:var(--green-bright); }
.primary-button:active { transform:translateY(1px); background:#267421; }
@media (max-width:767px) {
  .dashboard-header { align-items:flex-start; padding:10px 11px;margin-bottom:8px; }
  .menu-button { display:grid; width:38px;height:38px;place-items:center;flex-shrink:0;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--text); }
  .eyebrow { display:block; margin:0 0 4px;color:var(--text-muted);font-size:10px;text-transform:uppercase;letter-spacing:.12em; }
  h1 { font-size:21px; }
  .subtitle { display:none; }
  time { display:none; }
  .primary-button { width:40px;padding:0;justify-content:center;font-size:0; }
}
</style>
