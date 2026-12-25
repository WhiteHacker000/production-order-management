<script setup>
defineProps({ status: { type:String, required:true } })
const labels = { PENDING:'Pending', IN_PROGRESS:'In Progress', COMPLETED:'Completed' }
</script>

<template>
  <span class="status-badge" :class="status.toLowerCase().replace('_','-')">
    <span class="status-dot" aria-hidden="true"></span>{{ labels[status] || status }}
  </span>
</template>

<style scoped>
.status-badge { width:max-content;display:inline-flex;align-items:center;gap:7px;border:1px solid var(--border);border-radius:999px;padding:5px 8px;font-size:11px;font-weight:700;color:var(--text-secondary);background:#151515;white-space:nowrap; }
.status-dot { width:6px;height:6px;border-radius:50%;background:#777; }
.in-progress { color:#8fc68a;background:rgba(44,143,37,.08);border-color:rgba(57,197,47,.18); }
.in-progress .status-dot { background:var(--green-bright);box-shadow:0 0 7px var(--green-glow); }
.completed { color:#9eabb1;background:#171b1c;border-color:#293134; }
.completed .status-dot { background:var(--blue-muted); }
</style>
