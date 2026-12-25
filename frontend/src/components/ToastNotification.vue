<script setup>
import { CircleCheck, X } from 'lucide-vue-next'
defineProps({ message:String })
defineEmits(['close'])
</script>

<template>
  <Transition name="toast">
    <div class="toast" role="status" aria-live="polite">
      <CircleCheck :size="17" />
      <span>{{ message }}</span>
      <button type="button" aria-label="Dismiss notification" @click="$emit('close')"><X :size="14" /></button>
    </div>
  </Transition>
</template>

<style scoped>
.toast { position:fixed;right:18px;bottom:18px;z-index:120;min-width:290px;height:48px;display:flex;align-items:center;gap:9px;border:1px solid #31522f;border-radius:9px;background:#111512;color:var(--text);padding:0 10px 0 12px;box-shadow:0 12px 40px rgba(0,0,0,.42);font-size:12px; }
.toast svg:first-child { color:var(--green-bright); }
.toast span { flex:1; }
.toast button { width:28px;height:28px;display:grid;place-items:center;border:0;background:transparent;color:var(--text-muted); }
</style>
