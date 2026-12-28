<script setup>
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-vue-next'
import { useOrderStore } from '../stores/orderStore.js'

const store = useOrderStore()
</script>

<template>
  <div class="filters">
    <label class="search">
      <span class="sr-only">Search production orders</span>
      <Search :size="16" />
      <input :value="store.searchQuery" type="search" placeholder="Search ID or product..." @input="store.setSearchQuery($event.target.value)" />
    </label>
    <label class="select-wrap">
      <SlidersHorizontal :size="15" />
      <span class="sr-only">Filter by status</span>
      <select :value="store.filters.status" @change="store.setStatusFilter($event.target.value)">
        <option value="ALL">All statuses</option>
        <option value="PENDING">Pending</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="COMPLETED">Completed</option>
      </select>
    </label>
    <label class="select-wrap sort">
      <ArrowUpDown :size="15" />
      <span class="sr-only">Sort by due date</span>
      <select :value="store.filters.sortDirection" @change="store.setSortDirection($event.target.value)">
        <option value="asc">Due date: earliest</option>
        <option value="desc">Due date: latest</option>
      </select>
    </label>
    <button type="button" class="clear" :disabled="!store.searchQuery && store.filters.status === 'ALL' && store.filters.sortDirection === 'asc'" @click="store.clearFilters()">Clear</button>
  </div>
</template>

<style scoped>
.filters { display:flex;align-items:center;gap:8px; }
.search,.select-wrap { height:36px;display:flex;align-items:center;gap:8px;border:1px solid var(--glass-border);border-radius:8px;background:rgba(13,13,13,.82);color:var(--text-secondary);padding:0 10px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:border-color 150ms ease,background 150ms ease,box-shadow 150ms ease,transform 150ms ease; }
.search:focus-within,.select-wrap:focus-within { border-color:rgba(80,150,70,.64);background:rgba(17,18,17,.94);box-shadow:0 0 0 3px rgba(44,143,37,.09);transform:translateY(-1px); }
.search { width:220px; }
.search input { width:100%;border:0;outline:0;background:transparent;color:var(--text);font-size:12px; }
.search input::placeholder { color:var(--text-muted); }
.select-wrap select { border:0;outline:0;background:transparent;color:var(--text-secondary);font-size:12px;min-width:112px;transition:color 140ms ease; }
.sort select { min-width:145px; }
select option { background:#111;color:#fff; }
.clear { height:36px;border:0;background:transparent;color:var(--text-secondary);font-size:12px;padding:0 4px; }
.clear:not(:disabled):hover { color:var(--text); }
@media (max-width:767px) {
  .filters { width:100%;flex-wrap:wrap; }
  .search { width:100%; }
  .select-wrap { flex:1; }
  .select-wrap select { width:100%;min-width:0; }
  .sort { flex:1.15; }
}
</style>
