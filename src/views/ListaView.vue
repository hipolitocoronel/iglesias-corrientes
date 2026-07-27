<template>
  <div class="page">
    <div class="page-content">

      <!-- Progreso ────────────────────────────────────── -->
      <div class="progreso-card">
        <div class="prog-head">
          <div>
            <p class="prog-label">Nuestro recorrido</p>
            <p class="prog-sub">{{ visitadasCount }} de {{ iglesiaStore.iglesias.length }} iglesias recorridas</p>
          </div>
          <div class="prog-pct-ring" :style="ringStyle">
            <span class="prog-pct">{{ porcentaje }}<small>%</small></span>
          </div>
        </div>

        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: porcentaje + '%' }"></div>
        </div>

        <div class="prog-stats">
          <div class="prog-stat">
            <span class="dot dot--total"></span>{{ iglesiaStore.iglesias.length }} Total
          </div>
          <div class="prog-stat">
            <span class="dot dot--green"></span>{{ visitadasCount }} Visitadas
          </div>
          <div class="prog-stat">
            <span class="dot dot--pend"></span>{{ pendientesCount }} Pendientes
          </div>
        </div>
      </div>

      <!-- Buscador ─────────────────────────────────────── -->
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText
          v-model="busqueda"
          placeholder="Buscar por nombre o dirección..."
          aria-label="Buscar"
          fluid
        />
      </IconField>

      <!-- Filtros + orden ─────────────────────────────── -->
      <div class="controles-row">
        <div class="filtros-wrap" role="group" aria-label="Filtrar por estado">
          <button
            v-for="f in filtros"
            :key="f.value"
            class="filtro-pill"
            :class="{ 'filtro-pill--active': filtroActivo === f.value }"
            :aria-pressed="filtroActivo === f.value"
            @click="filtroActivo = f.value"
          >
            {{ f.label }}
          </button>
        </div>
        <Select
          v-model="orden"
          :options="opcionesOrden"
          option-label="label"
          option-value="value"
          aria-label="Ordenar"
          class="orden-select"
        />
      </div>

      <div class="resultados-row">
        <span class="resultados-count">{{ iglesiasFiltradas.length }} resultado{{ iglesiasFiltradas.length !== 1 ? 's' : '' }}</span>
        <button class="refresh-btn" aria-label="Refrescar" @click="refrescar" :disabled="iglesiaStore.loading">
          <span class="pi pi-refresh" :class="{ 'pi-spin': iglesiaStore.loading }"></span>
        </button>
      </div>

      <!-- Loading ──────────────────────────────────────── -->
      <div v-if="iglesiaStore.loading && !iglesiaStore.iglesias.length" class="lista-skeletons">
        <Skeleton v-for="n in 5" :key="n" height="5.5rem" border-radius="0.875rem" />
      </div>

      <!-- Empty ───────────────────────────────────────── -->
      <div v-else-if="iglesiasFiltradas.length === 0" class="empty-state">
        <span class="pi pi-map-marker empty-icon"></span>
        <p class="empty-title">Sin resultados</p>
        <small>Probá con otro filtro o agregá una iglesia</small>
      </div>

      <!-- Lista ───────────────────────────────────────── -->
      <div v-else class="iglesias-lista">
        <IglesiaCard
          v-for="iglesia in iglesiasFiltradas"
          :key="iglesia.id"
          :iglesia="iglesia"
          @select="irADetalle"
        />
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useIglesiasStore } from '@/stores/iglesias'
import { haptic } from '@/lib/haptics'
import IglesiaCard from '@/components/IglesiaCard.vue'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const iglesiaStore = useIglesiasStore()

const busqueda = ref(route.query.q || '')
const filtroActivo = ref(route.query.filtro || 'todas')
const orden = ref(route.query.orden || 'nombre')
const miUbicacion = ref(null)

const filtros = [
  { label: 'Todas', value: 'todas' },
  { label: 'Visitadas', value: 'visitadas' },
  { label: 'Pendientes', value: 'pendientes' },
]

const opcionesOrden = [
  { label: 'Nombre (A-Z)', value: 'nombre' },
  { label: 'Cercanía', value: 'cercania' },
  { label: 'Recientes', value: 'recientes' },
]

const visitadasCount = computed(() => iglesiaStore.iglesias.filter(i => i.visitada).length)
const pendientesCount = computed(() => iglesiaStore.iglesias.filter(i => !i.visitada).length)
const porcentaje = computed(() => {
  const total = iglesiaStore.iglesias.length
  return total ? Math.round((visitadasCount.value / total) * 100) : 0
})

const ringStyle = computed(() => ({
  background: `conic-gradient(var(--c-green) ${porcentaje.value * 3.6}deg, var(--c-border) 0deg)`,
}))

function distancia(a, b) {
  const dLat = Number(a.lat) - b.lat
  const dLng = Number(a.lng) - b.lng
  return dLat * dLat + dLng * dLng
}

const iglesiasFiltradas = computed(() => {
  let lista = [...iglesiaStore.iglesias]

  if (filtroActivo.value === 'visitadas') lista = lista.filter(i => i.visitada)
  if (filtroActivo.value === 'pendientes') lista = lista.filter(i => !i.visitada)

  if (busqueda.value.trim()) {
    const q = busqueda.value.toLowerCase()
    lista = lista.filter(i =>
      i.nombre.toLowerCase().includes(q) ||
      i.direccion?.toLowerCase().includes(q)
    )
  }

  if (orden.value === 'recientes') {
    lista.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''))
  } else if (orden.value === 'cercania' && miUbicacion.value) {
    lista.sort((a, b) => distancia(a, miUbicacion.value) - distancia(b, miUbicacion.value))
  } else {
    lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  }

  return lista
})

function irADetalle(iglesia) {
  haptic()
  router.push({ name: 'iglesia-detalle', params: { id: iglesia.id } })
}

async function refrescar() {
  haptic()
  try {
    await iglesiaStore.fetchAll()
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudo actualizar', life: 3000 })
  }
}

// Ordenar por cercanía necesita la ubicación del usuario
watch(orden, (val) => {
  if (val === 'cercania' && !miUbicacion.value && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => { miUbicacion.value = { lat: pos.coords.latitude, lng: pos.coords.longitude } },
      () => toast.add({ severity: 'warn', summary: 'No se pudo obtener tu ubicación', life: 3000 })
    )
  }
})

// Persistir búsqueda / filtro / orden en la URL
watch([busqueda, filtroActivo, orden], ([q, filtro, ord]) => {
  router.replace({
    query: {
      ...(q ? { q } : {}),
      ...(filtro !== 'todas' ? { filtro } : {}),
      ...(ord !== 'nombre' ? { orden: ord } : {}),
    },
  })
})

onMounted(async () => {
  try {
    await iglesiaStore.ensureLoaded()
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudieron cargar las iglesias', life: 3500 })
  }
})
</script>

<style scoped>
/* Tarjeta de progreso */
.progreso-card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.prog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.prog-label {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--c-text);
  line-height: 1.1;
}

.prog-sub {
  font-size: 0.78rem;
  color: var(--c-text-muted);
  margin-top: 0.2rem;
}

.prog-pct-ring {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.6s ease;
}

.prog-pct-ring::before {
  content: '';
  position: absolute;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--c-surface);
}

.prog-pct {
  position: relative;
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--c-green);
  line-height: 1;
}

.prog-pct small { font-size: 0.7rem; }

.progress-bar {
  height: 8px;
  background: var(--c-border);
  border-radius: 99px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--c-primary-light), var(--c-green));
  border-radius: 99px;
  transition: width 0.6s ease;
}

.prog-stats {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
}

.prog-stat {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--c-text-muted);
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot--total { background: var(--c-primary); }
.dot--green { background: var(--c-green); }
.dot--pend  { background: var(--c-border-strong); }

/* Controles */
.controles-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.filtros-wrap {
  display: flex;
  gap: 0.4rem;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.filtros-wrap::-webkit-scrollbar {
  display: none;
}

.orden-select {
  flex-shrink: 0;
  min-width: 8rem;
}

.filtro-pill {
  padding: 0.35rem 0.9rem;
  border-radius: 99px;
  border: 1.5px solid var(--c-border-strong);
  background: var(--c-surface);
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--c-text-muted);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
}

.filtro-pill--active {
  background: var(--c-primary);
  border-color: var(--c-primary);
  color: white;
}

.resultados-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.resultados-count {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--c-text-light);
}

.refresh-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: var(--c-text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.refresh-btn:active { background: var(--c-primary-alpha); color: var(--c-primary); }
.refresh-btn:disabled { opacity: 0.5; }

/* Skeletons */
.lista-skeletons {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* Empty */
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--c-text-light);
}

.empty-icon {
  font-size: 2.5rem;
  display: block;
  margin-bottom: 0.75rem;
  color: var(--c-border-strong);
}

.empty-title {
  font-family: var(--font-heading);
  font-size: 1.2rem;
  color: var(--c-text-muted);
  margin-bottom: 0.25rem;
}

/* Lista */
.iglesias-lista {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
</style>
