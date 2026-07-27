<template>
  <div class="app-layout">
    <header class="app-header">
      <div class="header-left">
        <button v-if="canGoBack" class="icon-btn" aria-label="Volver" @click="router.back()">
          <span class="pi pi-arrow-left"></span>
        </button>
        <div v-else class="header-brand" aria-hidden="true">
          <svg viewBox="0 0 24 24" class="header-brand-icon">
            <path d="M11.1 1.8h1.8v1.6h1.6v1.8h-1.6v1.6h-1.8V5.2H9.5V3.4h1.6z"/>
            <path d="M12 6.4 3.4 13.6V22H9v-3.8a3 3 0 0 1 6 0V22h5.6v-8.4z"/>
          </svg>
        </div>
      </div>

      <div class="header-center">
        <h2 class="header-title">{{ pageTitle }}</h2>
        <p v-if="!canGoBack" class="header-sub">Corrientes Capital</p>
      </div>

      <div class="header-right">
        <button
          class="icon-btn"
          aria-label="Ajustes"
          @click="router.push({ name: 'ajustes' })"
        >
          <span class="pi pi-cog"></span>
        </button>
      </div>
    </header>

    <main class="app-main">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>

    <nav class="bottom-nav">
      <RouterLink to="/mapa" class="nav-item" :class="{ active: route.name === 'mapa' }" aria-label="Mapa">
        <div class="nav-icon-wrap">
          <span class="pi pi-map"></span>
        </div>
        <span class="nav-label">Mapa</span>
      </RouterLink>

      <div class="nav-add-wrap">
        <RouterLink to="/iglesia/nueva" class="nav-add" aria-label="Agregar iglesia">
          <span class="pi pi-plus"></span>
        </RouterLink>
      </div>

      <RouterLink to="/lista" class="nav-item" :class="{ active: route.name === 'lista' }" aria-label="Lista">
        <div class="nav-icon-wrap">
          <span class="pi pi-list"></span>
        </div>
        <span class="nav-label">Lista</span>
      </RouterLink>
    </nav>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const pageTitles = {
  mapa:            'Mapa',
  lista:           'Iglesias',
  ajustes:         'Ajustes',
  'iglesia-nueva': 'Nueva Iglesia',
  'iglesia-editar':'Editar',
  'iglesia-detalle':'Detalle',
  'visita-nueva':  'Nueva Visita',
}

const pageTitle = computed(() => pageTitles[route.name] || 'Iglesias')
const canGoBack = computed(() => !['mapa', 'lista'].includes(route.name))
</script>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--c-bg);
}

/* ── Header ─────────────────────────────────────────────────────── */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1rem;
  background: var(--c-surface);
  border-bottom: 1px solid var(--c-border);
  box-shadow: 0 1px 8px rgba(0,0,0,0.04);
  flex-shrink: 0;
  min-height: 60px;
  z-index: 20;
}

.header-left,
.header-right {
  width: 40px;
  display: flex;
  align-items: center;
}

.header-right {
  justify-content: flex-end;
}

.header-center {
  text-align: center;
  flex: 1;
}

.header-brand {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #8b5cf6, #5b21b6);
  box-shadow: 0 2px 8px rgba(109, 40, 217, 0.35);
}

.header-brand-icon {
  width: 22px;
  height: 22px;
  fill: #ffffff;
}

.header-title {
  font-family: var(--font-heading);
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--c-primary-dark);
  line-height: 1.1;
}

.header-sub {
  font-size: 0.68rem;
  color: var(--c-text-light);
  margin-top: 0.15rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 600;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--c-text-muted);
  transition: background 0.15s, color 0.15s;
}

.icon-btn:active {
  background: var(--c-primary-alpha);
  color: var(--c-primary);
}

.icon-btn .pi {
  font-size: 1rem;
}

/* ── Main ───────────────────────────────────────────────────────── */
.app-main {
  flex: 1;
  overflow: hidden;
  position: relative;
}

/* ── Bottom nav ─────────────────────────────────────────────────── */
.bottom-nav {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: var(--c-surface);
  border-top: 1px solid var(--c-border);
  padding: 0.5rem 1rem;
  padding-bottom: calc(0.5rem + env(safe-area-inset-bottom));
  flex-shrink: 0;
  position: relative;
  overflow: visible;
  z-index: 30;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  text-decoration: none;
  color: var(--c-text-light);
  flex: 1;
  transition: color 0.2s;
}

.nav-icon-wrap {
  width: 40px;
  height: 32px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.nav-item .pi {
  font-size: 1.2rem;
}

.nav-label {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.nav-item.active {
  color: var(--c-primary);
}

.nav-item.active .nav-icon-wrap {
  background: var(--c-primary-alpha);
}

.nav-add-wrap {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.nav-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--c-accent-light), var(--c-accent));
  color: white;
  text-decoration: none;
  position: absolute;
  bottom: 0.5rem;
  box-shadow: 0 4px 16px rgba(217, 119, 6, 0.45);
  transition: transform 0.15s, box-shadow 0.15s;
}

.nav-add:active {
  transform: scale(0.93);
  box-shadow: 0 2px 8px rgba(217, 119, 6, 0.3);
}

.nav-add .pi {
  font-size: 1.3rem;
}

/* ── Transición de vistas ───────────────────────────────────────── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
