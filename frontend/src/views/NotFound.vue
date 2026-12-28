<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="not-found">
    <span>404</span>
    <h2>Page not found</h2>
    <p>The destination may have moved or is not part of this workspace.</p>
    <RouterLink to="/overview">Return to Overview</RouterLink>
  </section>
</template>

<style scoped>
.not-found { margin-top:30px;padding:44px 20px;text-align:center;background:var(--card);border:1px solid var(--border);border-radius:var(--radius); }
.not-found > span { color:var(--green-bright);font-size:12px;font-weight:700;letter-spacing:.14em; }
.not-found h2 { margin:9px 0;font-size:20px; }
.not-found p { color:var(--text-secondary);font-size:12px; }
.not-found a { display:inline-block;margin-top:10px;color:#9cc995;font-size:12px; }
</style>
