<template>
  <div class="page">
    <div class="page-content">

      <!-- Perfil -->
      <div class="perfil-card">
        <div class="perfil-avatar">
          <span class="pi pi-user"></span>
        </div>
        <div class="perfil-info">
          <p class="perfil-nombre">{{ auth.model?.name || 'Usuario' }}</p>
          <p class="perfil-email">{{ auth.model?.email }}</p>
        </div>
      </div>

      <!-- Preferencias -->
      <div class="section-label">Preferencias</div>
      <div class="opciones-card">
        <div class="opcion-row">
          <div class="opcion-left">
            <span class="opcion-icon" :class="{ 'opcion-icon--dark': isDark }">
              <span class="pi" :class="isDark ? 'pi-moon' : 'pi-sun'"></span>
            </span>
            <div>
              <p class="opcion-titulo">Modo oscuro</p>
              <p class="opcion-desc">{{ isDark ? 'Activado' : 'Desactivado' }}</p>
            </div>
          </div>
          <ToggleSwitch :model-value="isDark" @update:model-value="onToggleTheme" />
        </div>
      </div>

      <!-- Datos -->
      <div class="section-label">Datos</div>
      <div class="opciones-card">
        <div class="opcion-row opcion-row--stat">
          <div class="opcion-left">
            <span class="opcion-icon opcion-icon--muted">
              <span class="pi pi-map-marker"></span>
            </span>
            <p class="opcion-titulo">Iglesias registradas</p>
          </div>
          <span class="opcion-valor">{{ iglesiaStore.iglesias.length }}</span>
        </div>
        <div class="opcion-row opcion-row--stat">
          <div class="opcion-left">
            <span class="opcion-icon opcion-icon--green">
              <span class="pi pi-check-circle"></span>
            </span>
            <p class="opcion-titulo">Visitadas</p>
          </div>
          <span class="opcion-valor">{{ visitadasCount }}</span>
        </div>
      </div>

      <!-- Cerrar sesión -->
      <Button
        label="Cerrar sesión"
        icon="pi pi-sign-out"
        severity="danger"
        outlined
        fluid
        @click="handleLogout"
      />

      <p class="version">Iglesias Corrientes · v0.1.0</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useIglesiasStore } from '@/stores/iglesias'
import { useTheme } from '@/composables/useTheme'
import { haptic } from '@/lib/haptics'
import Button from 'primevue/button'
import ToggleSwitch from 'primevue/toggleswitch'

const router = useRouter()
const auth = useAuthStore()
const iglesiaStore = useIglesiasStore()
const { isDark, toggleTheme } = useTheme()

const visitadasCount = computed(() => iglesiaStore.iglesias.filter(i => i.visitada).length)

function onToggleTheme() {
  haptic(8)
  toggleTheme()
}

function handleLogout() {
  auth.logout()
  router.push({ name: 'login' })
}

onMounted(() => iglesiaStore.ensureLoaded())
</script>

<style scoped>
.perfil-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  box-shadow: var(--shadow-sm);
}

.perfil-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--c-primary-light), var(--c-primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.perfil-nombre {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--c-text);
}

.perfil-email {
  font-size: 0.8rem;
  color: var(--c-text-muted);
  margin-top: 0.1rem;
}

.section-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--c-text-light);
  padding-left: 0.25rem;
  margin-top: 0.5rem;
}

.opciones-card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.opcion-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1rem;
}

.opcion-row + .opcion-row {
  border-top: 1px solid var(--c-border);
}

.opcion-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.opcion-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: var(--c-primary-alpha);
  color: var(--c-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.opcion-icon--dark { background: rgba(167,139,250,0.16); }
.opcion-icon--muted { background: var(--c-border); color: var(--c-text-muted); }
.opcion-icon--green { background: var(--c-green-alpha); color: var(--c-green); }

.opcion-titulo {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--c-text);
}

.opcion-desc {
  font-size: 0.75rem;
  color: var(--c-text-light);
  margin-top: 0.1rem;
}

.opcion-valor {
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--c-primary);
}

.version {
  text-align: center;
  font-size: 0.72rem;
  color: var(--c-text-light);
  margin-top: 0.5rem;
}
</style>
