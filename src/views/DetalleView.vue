<template>
  <div class="page" v-if="iglesia">

    <!-- Hero ───────────────────────────────────────────── -->
    <div class="hero">
      <img
        v-if="iglesiaStore.getImageUrl(iglesia)"
        :src="iglesiaStore.getImageUrl(iglesia)"
        class="hero-img"
        alt=""
      />
      <div v-else class="hero-placeholder">
        <span class="pi pi-map-marker hero-placeholder-icon"></span>
      </div>

      <div class="hero-gradient"></div>

      <div class="hero-bottom">
        <Tag
          :value="iglesia.visitada ? '✓ Visitada' : 'Pendiente'"
          :class="iglesia.visitada ? 'tag-ok' : 'tag-pend'"
          class="custom-tag"
        />
        <div class="hero-actions">
          <button class="icon-btn-white" aria-label="Compartir" @click="compartir">
            <span class="pi pi-share-alt"></span>
          </button>
          <button class="icon-btn-white" aria-label="Editar" @click="router.push({ name: 'iglesia-editar', params: { id: iglesia.id } })">
            <span class="pi pi-pencil"></span>
          </button>
        </div>
      </div>
    </div>

    <div class="page-content">

      <!-- Nombre ─────────────────────────────────────── -->
      <div class="iglesia-header">
        <h1 class="iglesia-nombre">{{ iglesia.nombre }}</h1>
        <p v-if="visitasStore.visitas.length" class="iglesia-meta">
          <span class="pi pi-calendar-check"></span>
          {{ visitasStore.visitas.length }} {{ visitasStore.visitas.length === 1 ? 'visita' : 'visitas' }} · última el {{ ultimaVisita }}
        </p>
        <p v-else class="iglesia-meta iglesia-meta--pend">
          <span class="pi pi-clock"></span>
          Todavía sin visitas registradas
        </p>
      </div>

      <!-- Ubicación ───────────────────────────────────── -->
      <a
        v-if="iglesia.direccion"
        :href="`https://maps.google.com/?q=${iglesia.lat},${iglesia.lng}`"
        target="_blank"
        class="ubicacion-row"
      >
        <div class="ubicacion-icon">
          <span class="pi pi-map-marker"></span>
        </div>
        <span class="ubicacion-text">{{ iglesia.direccion }}</span>
        <span class="pi pi-external-link ubicacion-link-icon"></span>
      </a>

      <!-- Notas ───────────────────────────────────────── -->
      <div v-if="iglesia.notas" class="notas-card">
        <p class="notas-text">{{ iglesia.notas }}</p>
      </div>

      <!-- Acción principal ────────────────────────────── -->
      <Button
        :icon="iglesia.visitada ? 'pi pi-times-circle' : 'pi pi-check-circle'"
        :label="iglesia.visitada ? 'Marcar como pendiente' : 'Marcar como visitada'"
        :severity="iglesia.visitada ? 'secondary' : 'success'"
        :outlined="iglesia.visitada"
        fluid
        rounded
        :loading="toggling"
        @click="toggleVisitada"
      />

      <div class="section-divider">
        <span class="section-divider-line"></span>
        <span class="section-divider-text">Visitas</span>
        <span class="section-divider-line"></span>
      </div>

      <!-- Visitas ─────────────────────────────────────── -->
      <div class="visitas-header">
        <p class="section-count">{{ visitasStore.visitas.length }} visita{{ visitasStore.visitas.length !== 1 ? 's' : '' }} registrada{{ visitasStore.visitas.length !== 1 ? 's' : '' }}</p>
        <Button
          icon="pi pi-plus"
          label="Nueva"
          size="small"
          rounded
          @click="router.push({ name: 'visita-nueva', params: { id: iglesia.id } })"
        />
      </div>

      <div v-if="visitasStore.loading">
        <Skeleton v-for="n in 2" :key="n" height="4.5rem" border-radius="0.875rem" class="sk" />
      </div>

      <div v-else-if="visitasStore.visitas.length === 0" class="empty-visitas">
        <span class="pi pi-calendar empty-visitas-icon"></span>
        <p>Todavía no registraron ninguna visita</p>
      </div>

      <div v-else class="visitas-lista">
        <div v-for="visita in visitasStore.visitas" :key="visita.id" class="visita-card">
          <div class="visita-top">
            <div class="visita-fecha-row">
              <span class="pi pi-calendar visita-cal-icon"></span>
              <span class="visita-fecha">{{ formatFecha(visita.fecha) }}</span>
            </div>
            <button class="delete-btn" @click="confirmarEliminarVisita(visita.id)">
              <span class="pi pi-trash"></span>
            </button>
          </div>
          <p v-if="visita.notas" class="visita-notas">{{ visita.notas }}</p>
          <div v-if="visitasStore.getFotoUrls(visita).length" class="visita-fotos">
            <img
              v-for="(url, i) in visitasStore.getFotoUrls(visita)"
              :key="i"
              :src="url"
              class="visita-foto"
              alt=""
              @click="fotoAmpliada = url"
            />
          </div>
        </div>
      </div>

    </div>

    <!-- Lightbox ─────────────────────────────────────── -->
    <Transition name="fade">
      <div v-if="fotoAmpliada" class="lightbox" @click="fotoAmpliada = null">
        <img :src="fotoAmpliada" class="lightbox-img" alt="" />
        <button class="lightbox-close"><span class="pi pi-times"></span></button>
      </div>
    </Transition>

  </div>

  <div v-else-if="loading" class="loading-page">
    <ProgressSpinner />
  </div>

  <div v-else-if="estado === 'error'" class="notfound-page">
    <span class="pi pi-wifi notfound-icon"></span>
    <p class="notfound-title">Sin conexión</p>
    <small>No pudimos cargar la iglesia. Revisá tu conexión.</small>
    <Button label="Reintentar" icon="pi pi-refresh" rounded @click="cargar" />
  </div>

  <div v-else class="notfound-page">
    <span class="pi pi-exclamation-circle notfound-icon"></span>
    <p class="notfound-title">No se encontró la iglesia</p>
    <small>Puede que haya sido eliminada.</small>
    <Button label="Volver" icon="pi pi-arrow-left" rounded @click="router.push({ name: 'lista' })" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { useIglesiasStore } from '@/stores/iglesias'
import { useVisitasStore } from '@/stores/visitas'
import { haptic } from '@/lib/haptics'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import ProgressSpinner from 'primevue/progressspinner'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const confirm = useConfirm()
const iglesiaStore = useIglesiasStore()
const visitasStore = useVisitasStore()

const iglesia = ref(null)
const loading = ref(true)
const estado = ref('loading') // loading | ok | notfound | error
const toggling = ref(false)
const fotoAmpliada = ref(null)

function formatFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-AR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

const ultimaVisita = computed(() => {
  const v = visitasStore.visitas[0]
  return v ? new Date(v.fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
})

async function toggleVisitada() {
  toggling.value = true
  haptic(15)
  try {
    iglesia.value = await iglesiaStore.toggleVisitada(iglesia.value.id, !iglesia.value.visitada)
    toast.add({
      severity: 'success',
      summary: iglesia.value.visitada ? '¡Marcada como visitada!' : 'Marcada como pendiente',
      life: 2000,
    })
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudo actualizar', life: 3000 })
  } finally {
    toggling.value = false
  }
}

async function compartir() {
  haptic()
  const texto = `${iglesia.value.nombre}${iglesia.value.direccion ? ' — ' + iglesia.value.direccion : ''}`
  const url = iglesia.value.lat && iglesia.value.lng
    ? `https://maps.google.com/?q=${iglesia.value.lat},${iglesia.value.lng}`
    : location.href
  try {
    if (navigator.share) {
      await navigator.share({ title: iglesia.value.nombre, text: texto, url })
    } else {
      await navigator.clipboard.writeText(`${texto}\n${url}`)
      toast.add({ severity: 'success', summary: 'Copiado al portapapeles', life: 2000 })
    }
  } catch {
    /* cancelado por el usuario */
  }
}

function confirmarEliminarVisita(id) {
  confirm.require({
    message: '¿Eliminar esta visita?',
    header: 'Confirmar',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Eliminar',
    rejectLabel: 'Cancelar',
    acceptSeverity: 'danger',
    accept: () => visitasStore.remove(id),
  })
}

async function cargar() {
  loading.value = true
  estado.value = 'loading'

  // 1) La iglesia (si falla, mostramos not-found o error)
  try {
    iglesia.value = await iglesiaStore.getById(route.params.id)
    estado.value = 'ok'
  } catch (e) {
    console.error('[Detalle] error al traer la iglesia:', e?.status, e)
    iglesia.value = null
    estado.value = e?.status === 404 ? 'notfound' : 'error'
    loading.value = false
    return
  }

  // 2) Las visitas: si fallan, NO rompemos el detalle (queda vacío el historial)
  try {
    await visitasStore.fetchByIglesia(route.params.id)
  } catch (e) {
    console.error('[Detalle] error al traer las visitas:', e?.status, e)
  } finally {
    loading.value = false
  }
}

onMounted(cargar)
</script>

<style scoped>
.loading-page {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notfound-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem;
  text-align: center;
  color: var(--c-text-light);
}

.notfound-icon {
  font-size: 3rem;
  color: var(--c-border-strong);
  margin-bottom: 0.5rem;
}

.notfound-title {
  font-family: var(--font-heading);
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--c-text-muted);
}

.notfound-page small { margin-bottom: 1rem; }

.hero-actions {
  display: flex;
  gap: 0.5rem;
}

/* Hero */
.hero {
  position: relative;
  height: 240px;
  flex-shrink: 0;
  overflow: hidden;
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(145deg, var(--c-primary-dark), var(--c-primary-light));
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-placeholder-icon {
  font-size: 4rem;
  color: rgba(255,255,255,0.25);
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%);
}

.hero-bottom {
  position: absolute;
  bottom: 0.875rem;
  left: 1rem;
  right: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.custom-tag {
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  border-radius: 99px;
  padding: 0.3rem 0.8rem;
}

.tag-ok   { background: var(--c-green) !important; color: white !important; }
.tag-pend { background: rgba(255,255,255,0.2) !important; color: white !important; border: 1px solid rgba(255,255,255,0.4) !important; }

.icon-btn-white {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.2);
  backdrop-filter: blur(4px);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
}

/* Content */
.iglesia-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
}

.iglesia-nombre {
  font-family: var(--font-heading);
  font-size: 1.6rem;
  color: var(--c-primary-dark);
  margin-bottom: 0.4rem;
  line-height: 1.15;
}

.iglesia-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--c-green);
}

.iglesia-meta--pend { color: var(--c-text-light); }

.iglesia-meta .pi { font-size: 0.85rem; }

/* Ubicación */
.ubicacion-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: 0.75rem;
  text-decoration: none;
  color: var(--c-text);
  box-shadow: var(--shadow-sm);
}

.ubicacion-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: var(--c-primary-alpha);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--c-primary);
  flex-shrink: 0;
}

.ubicacion-icon .pi { font-size: 0.9rem; }

.ubicacion-text {
  flex: 1;
  font-size: 0.875rem;
  color: var(--c-text-muted);
}

.ubicacion-link-icon {
  font-size: 0.75rem;
  color: var(--c-primary-light);
}

/* Notas */
.notas-card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: 0.875rem;
  border-left: 3px solid var(--c-accent);
}

.notas-text {
  font-size: 0.875rem;
  color: var(--c-text-muted);
  line-height: 1.6;
}

/* Divider */
.section-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.25rem 0;
}

.section-divider-line {
  flex: 1;
  height: 1px;
  background: var(--c-border);
}

.section-divider-text {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--c-text-light);
}

/* Visitas */
.visitas-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-count {
  font-size: 0.875rem;
  color: var(--c-text-muted);
}

.sk { margin-bottom: 0.5rem; }

.empty-visitas {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--c-text-light);
  font-size: 0.875rem;
}

.empty-visitas-icon {
  display: block;
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: var(--c-border-strong);
}

.visitas-lista {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.visita-card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: 0.875rem;
  box-shadow: var(--shadow-sm);
}

.visita-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.4rem;
}

.visita-fecha-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.visita-cal-icon {
  color: var(--c-primary-light);
  font-size: 0.85rem;
}

.visita-fecha {
  font-size: 0.825rem;
  font-weight: 600;
  color: var(--c-text-muted);
  text-transform: capitalize;
}

.delete-btn {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: var(--c-text-light);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  transition: background 0.15s, color 0.15s;
}

.delete-btn:active {
  background: #fee2e2;
  color: #dc2626;
}

.visita-notas {
  font-size: 0.875rem;
  color: var(--c-text-muted);
  line-height: 1.5;
  margin-bottom: 0.6rem;
}

.visita-fotos {
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
}

.visita-foto {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  flex-shrink: 0;
  cursor: pointer;
}

/* Lightbox */
.lightbox {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.lightbox-img {
  max-width: 100%;
  max-height: 90vh;
  border-radius: var(--radius-md);
}

.lightbox-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.15);
  color: white;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
