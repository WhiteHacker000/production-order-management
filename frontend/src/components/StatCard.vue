<script setup>
defineProps({
  label: String,
  value: Number,
  icon: {
    type: Function,
    required: true,
  },
  tone: String,
})
</script>

<template>
  <article class="stat-card" :class="tone">
    <div class="stat-top">
      <span>{{ label }}</span>
      <div class="stat-icon"><component :is="icon" :size="16" stroke-width="1.8" /></div>
    </div>
    <strong>{{ value }}</strong>
  </article>
</template>

<style scoped>
.stat-card { min-height:118px; padding:18px 18px 16px; background:linear-gradient(145deg,rgba(25,27,25,.9),rgba(15,15,15,.88));border:1px solid var(--glass-border);border-radius:var(--radius);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 10px 30px rgba(0,0,0,.16);transition:border 180ms ease,transform 180ms ease,box-shadow 180ms ease;animation:card-rise 360ms ease both; }
.stat-card:hover { border-color:rgba(90,145,83,.36); transform:translateY(-2px); box-shadow:0 14px 30px rgba(0,0,0,.24); }
.stat-top { display:flex;align-items:center;justify-content:space-between;color:var(--text-secondary);font-size:12px; }
.stat-icon { width:28px;height:28px;display:grid;place-items:center;border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--text-secondary); }
.stat-card strong { display:block;margin-top:18px;font-size:30px;line-height:1;letter-spacing:-.04em; }
.stat-card.progress .stat-icon { color:var(--green-bright); border-color:rgba(57,197,47,.22); }
</style>
