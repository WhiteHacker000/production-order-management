<script setup>
import { RotateCcw } from 'lucide-vue-next'
import { preferenceError, preferences, resetPreferences } from '../composables/usePreferences.js'
</script>

<template>
  <div class="settings-page">
    <div v-if="preferenceError" class="settings-error" role="alert">{{ preferenceError }}</div>
    <section class="settings-card" aria-labelledby="general-heading">
      <header>
        <div><p class="settings-eyebrow">Workspace defaults</p><h2 id="general-heading">General</h2></div>
      </header>
      <div class="setting-row">
        <div><strong>Default landing page</strong><p>Used when opening the dashboard root URL.</p></div>
        <select v-model="preferences.defaultPage" aria-label="Default landing page">
          <option value="overview">Overview</option>
          <option value="orders">Production Orders</option>
          <option value="analytics">Analytics</option>
          <option value="settings">Settings</option>
        </select>
      </div>
    </section>

    <section class="settings-card" aria-labelledby="appearance-heading">
      <header>
        <div><p class="settings-eyebrow">Display</p><h2 id="appearance-heading">Appearance</h2></div>
      </header>
      <div class="setting-row">
        <div><strong>Table density</strong><p>Choose the amount of row spacing in the order table.</p></div>
        <select v-model="preferences.tableDensity" aria-label="Table density">
          <option value="comfortable">Comfortable</option>
          <option value="compact">Compact</option>
        </select>
      </div>
      <div class="setting-row">
        <div><strong>Theme</strong><p>The jet-black SuDu operations theme is fixed for this prototype.</p></div>
        <span class="fixed-value">Dark · Brand default</span>
      </div>
    </section>

    <section class="settings-card" aria-labelledby="notifications-heading">
      <header>
        <div><p class="settings-eyebrow">Feedback</p><h2 id="notifications-heading">Notifications</h2></div>
      </header>
      <div class="setting-row">
        <div><strong>In-app notifications</strong><p>Show confirmations, warnings, and errors for production activity.</p></div>
        <label class="toggle">
          <input v-model="preferences.notificationsEnabled" type="checkbox" aria-label="Enable in-app notifications" />
          <span aria-hidden="true"></span>
        </label>
      </div>
      <div class="setting-row">
        <div><strong>Notification duration</strong><p>How long in-app notifications stay visible. Changing this also updates notifications already on screen.</p></div>
        <select v-model.number="preferences.notificationDuration" aria-label="Notification duration">
          <option :value="3">3 seconds</option>
          <option :value="4">4 seconds</option>
          <option :value="5">5 seconds</option>
          <option :value="8">8 seconds</option>
        </select>
      </div>
    </section>

    <section class="settings-card about-card" aria-labelledby="about-heading">
      <header>
        <div><p class="settings-eyebrow">Product details</p><h2 id="about-heading">About</h2></div>
      </header>
      <dl>
        <div><dt>Application</dt><dd>SuDu AI Production Order Management</dd></div>
        <div><dt>Version</dt><dd>1.0.0</dd></div>
        <div><dt>Frontend</dt><dd>Vue 3 · Vite · Pinia · Vue Router</dd></div>
        <div><dt>Backend</dt><dd>Node.js · Express 5 · Prisma 7</dd></div>
        <div><dt>Database</dt><dd>SQLite</dd></div>
      </dl>
    </section>

    <div class="settings-actions">
      <p>Preferences are saved in this browser on this device.</p>
      <button type="button" @click="resetPreferences"><RotateCcw :size="15" /> Restore defaults</button>
    </div>
  </div>
</template>

<style scoped>
.settings-page { max-width:860px;display:flex;flex-direction:column;gap:12px;padding-top:18px; }
.settings-card { overflow:hidden;background:rgba(17,17,17,.82);border:1px solid var(--glass-border);border-radius:var(--radius);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 12px 32px rgba(0,0,0,.16); }
.settings-card header { min-height:68px;display:flex;align-items:center;padding:13px 18px;border-bottom:1px solid var(--border); }
.settings-eyebrow { margin:0 0 4px;color:var(--text-muted);font-size:9px;text-transform:uppercase;letter-spacing:.13em; }
.settings-card h2 { margin:0;font-size:15px; }
.setting-row { min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:13px 18px;border-bottom:1px solid #1d1d1d; }
.setting-row:last-child { border-bottom:0; }
.setting-row strong { color:var(--text);font-size:12px; }
.setting-row p { margin:5px 0 0;color:var(--text-muted);font-size:11px; }
.setting-row select { min-width:150px;height:36px;border:1px solid var(--border);border-radius:7px;background:rgba(10,10,10,.9);color:var(--text-secondary);padding:0 9px;font-size:11px;transition:border-color 150ms ease,background 150ms ease,box-shadow 150ms ease,transform 150ms ease; }
.setting-row select:focus-visible { border-color:rgba(80,150,70,.7);box-shadow:0 0 0 3px rgba(44,143,37,.12);transform:translateY(-1px); }
.setting-row option { background:#111;color:#fff; }
.fixed-value { color:var(--text-secondary);font-size:11px; }
.toggle { position:relative;width:40px;height:23px;flex-shrink:0; }
.toggle input { position:absolute;width:1px;height:1px;opacity:0; }
.toggle span { position:absolute;inset:0;border:1px solid var(--border);border-radius:99px;background:#222;cursor:pointer;transition:background 160ms ease; }
.toggle span::after { content:"";position:absolute;top:3px;left:3px;width:15px;height:15px;border-radius:50%;background:#929292;transition:transform 160ms ease,background 160ms ease; }
.toggle input:checked + span { background:var(--green);border-color:#3ba133; }
.toggle input:checked + span::after { transform:translateX(17px);background:#fff; }
.toggle input:focus-visible + span { outline:2px solid var(--green-bright);outline-offset:3px; }
.about-card dl { margin:0;padding:4px 18px 10px; }
.about-card dl div { min-height:39px;display:grid;grid-template-columns:140px 1fr;align-items:center;border-bottom:1px solid #1d1d1d; }
.about-card dl div:last-child { border:0; }
.about-card dt { color:var(--text-muted);font-size:11px; }
.about-card dd { margin:0;color:var(--text-secondary);font-size:11px; }
.settings-actions { display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 2px; }
.settings-actions p { color:var(--text-muted);font-size:10px; }
.settings-actions button { min-height:34px;display:flex;align-items:center;gap:7px;border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--text-secondary);padding:0 10px;font-size:11px; }
.settings-actions button:hover { color:var(--text);border-color:#444; }
.settings-error { border:1px solid #4a3030;border-radius:8px;background:#171111;color:#e1b8b8;padding:10px 12px;font-size:11px; }
@media (max-width:767px) { .settings-page { padding-top:12px; } .setting-row { align-items:flex-start; } .setting-row select { min-width:125px;max-width:45%; } .settings-actions { align-items:flex-start;flex-direction:column;gap:2px; } .about-card dl div { grid-template-columns:105px 1fr; } }
</style>
