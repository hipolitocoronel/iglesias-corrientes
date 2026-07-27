<template>
  <div class="mapa-view">
    <div class="mapa-topbar">
      <div class="mapa-filtros" role="group" aria-label="Filtrar iglesias">
        <button
          v-for="f in opcionesFiltro"
          :key="f.value"
          class="filtro-pill"
          :class="{ 'filtro-pill--active': filtro === f.value }"
          :aria-pressed="filtro === f.value"
          @click="filtro = f.value"
        >
          {{ f.label }}
        </button>
      </div>
      <span class="mapa-contador">{{ iglesiasFiltradas.length }} {{ iglesiasFiltradas.length === 1 ? 'iglesia' : 'iglesias' }}</span>
    </div>

    <div ref="mapEl" class="mapa-container"></div>

    <!-- Leyenda -->
    <Transition name="fade">
      <div v-if="!selected" class="mapa-leyenda">
        <span class="ley-item"><span class="ley-pin ley-pin--verde"></span>Visitada</span>
        <span class="ley-item"><span class="ley-pin ley-pin--violeta"></span>Pendiente</span>
      </div>
    </Transition>

    <!-- Controles flotantes -->
    <div class="mapa-controles">
      <button class="ctrl-btn" aria-label="Refrescar" @click="refrescar" :disabled="iglesiaStore.loading">
        <span class="pi pi-refresh" :class="{ 'pi-spin': iglesiaStore.loading }"></span>
      </button>
      <button class="ctrl-btn" aria-label="Centrar en mi ubicación" @click="centrarEnMi" :disabled="gpsLoading">
        <span class="pi" :class="gpsLoading ? 'pi-spin pi-spinner' : 'pi-compass'"></span>
      </button>
    </div>

    <!-- Card flotante al tocar un marcador -->
    <Transition name="slide-up">
      <div
        v-if="selected"
        class="iglesia-card-flotante"
        role="button"
        tabindex="0"
        @click="irADetalle(selected)"
        @keydown.enter="irADetalle(selected)"
      >
        <img
          v-if="iglesiaStore.getImageUrl(selected, true)"
          :src="iglesiaStore.getImageUrl(selected, true)"
          class="card-img"
          loading="lazy"
          alt=""
        />
        <div v-else class="card-img-placeholder">
          <span class="pi pi-map-marker"></span>
        </div>
        <div class="card-info">
          <p class="card-nombre">{{ selected.nombre }}</p>
          <p v-if="selected.direccion" class="card-direccion">{{ selected.direccion }}</p>
          <Tag
            :value="selected.visitada ? 'Visitada' : 'Pendiente'"
            :severity="selected.visitada ? 'success' : 'secondary'"
            rounded
          />
        </div>
        <span class="pi pi-chevron-right card-arrow"></span>
      </div>
    </Transition>

    <Transition name="fade">
      <div v-if="!mapListo" class="mapa-loading">
        <div class="mapa-loading-box">
          <div class="mapa-loading-mark">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11.1 1.8h1.8v1.6h1.6v1.8h-1.6v1.6h-1.8V5.2H9.5V3.4h1.6z"/>
              <path d="M12 6.4 3.4 13.6V22H9v-3.8a3 3 0 0 1 6 0V22h5.6v-8.4z"/>
            </svg>
          </div>
          <p class="mapa-loading-text">Cargando el mapa…</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { useIglesiasStore } from '@/stores/iglesias'
import { useTheme } from '@/composables/useTheme'
import { haptic } from '@/lib/haptics'
import { loadMaps } from '@/lib/maps'
import { lightMapStyle, darkMapStyle } from '@/lib/mapStyles'
import Tag from 'primevue/tag'

const CENTRO = { lat: -27.4806, lng: -58.8341 }
const selected = ref(null)
const gpsLoading = ref(false)
const mapListo = ref(false)
const mapEl = ref(null)
const iglesiaStore = useIglesiasStore()
const { isDark } = useTheme()
const router = useRouter()
const toast = useToast()

let google = null
let mapInstance = null
let clusterer = null
let markers = []
let userMarker = null

const filtro = ref('todas')
const opcionesFiltro = [
  { label: 'Todas', value: 'todas' },
  { label: 'Visitadas', value: 'visitadas' },
  { label: 'Pendientes', value: 'pendientes' },
]

const iglesiasFiltradas = computed(() => {
  let lista = iglesiaStore.iglesias.filter(i => i.lat && i.lng)
  if (filtro.value === 'visitadas') return lista.filter(i => i.visitada)
  if (filtro.value === 'pendientes') return lista.filter(i => !i.visitada)
  return lista
})

function irADetalle(iglesia) {
  haptic()
  router.push({ name: 'iglesia-detalle', params: { id: iglesia.id } })
}

// ── Íconos ──────────────────────────────────────────────────────────────
function iconoIglesia(visitada) {
  const color = visitada ? '#16a34a' : '#7c3aed'
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">` +
    `<path d="M20 0C9 0 0 8.7 0 19.4 0 34 20 52 20 52s20-18 20-32.6C40 8.7 31 0 20 0z" fill="${color}" stroke="#ffffff" stroke-width="2"/>` +
    `<g fill="#ffffff">` +
      `<rect x="19.1" y="5" width="1.8" height="7" rx="0.5"/>` +
      `<rect x="16.9" y="6.7" width="6.2" height="1.8" rx="0.5"/>` +
      `<path d="M20 10.3 11 18.8 29 18.8Z"/>` +
      `<rect x="13.4" y="18" width="13.2" height="12.6" rx="0.8"/>` +
    `</g>` +
    `<path d="M20 22a2.6 2.6 0 0 0-2.6 2.6v6h5.2v-6A2.6 2.6 0 0 0 20 22z" fill="${color}"/>` +
    `</svg>`
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: new google.maps.Size(40, 52),
    anchor: new google.maps.Point(20, 52),
  }
}

function iconoUbicacion() {
  return {
    path: google.maps.SymbolPath.CIRCLE,
    fillColor: '#2563eb', fillOpacity: 1,
    strokeColor: '#ffffff', strokeWeight: 3, scale: 7,
  }
}

// Cluster coloreado según estado: verde si TODAS las de adentro están visitadas
const clusterRenderer = {
  render(cluster) {
    const { count, position, markers: hijos } = cluster
    const todasVisitadas = hijos.every(m => m.iglesiaVisitada)
    const core = todasVisitadas ? '#16a34a' : '#6d28d9'
    const halo = todasVisitadas ? '#22c55e' : '#7c3aed'
    const size = count < 10 ? 42 : count < 25 ? 50 : 58
    const r = size / 2
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      `<circle cx="${r}" cy="${r}" r="${r}" fill="${halo}" opacity="0.25"/>` +
      `<circle cx="${r}" cy="${r}" r="${r - 5}" fill="${core}"/>` +
      `</svg>`
    return new google.maps.Marker({
      position,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
        scaledSize: new google.maps.Size(size, size),
        anchor: new google.maps.Point(r, r),
      },
      label: { text: String(count), color: '#ffffff', fontSize: '13px', fontWeight: '700', fontFamily: 'Nunito, sans-serif' },
      zIndex: 1000 + count,
    })
  },
}

// Al tocar un cluster: acercar suavemente para desagruparlo
function onClusterClick(_event, cluster, map) {
  map.panTo(cluster.position)
  const target = Math.min((map.getZoom() || 14) + 2, 18)
  window.setTimeout(() => map.setZoom(target), 220)
}

// ── Render de marcadores ────────────────────────────────────────────────
function renderMarkers() {
  if (!mapInstance) return
  markers.forEach(m => m.setMap(null))
  markers = iglesiasFiltradas.value.map((ig) => {
    const marker = new google.maps.Marker({
      position: { lat: Number(ig.lat), lng: Number(ig.lng) },
      icon: iconoIglesia(ig.visitada),
      title: ig.nombre,
    })
    marker.iglesiaVisitada = ig.visitada
    marker.addListener('click', () => { selected.value = ig })
    return marker
  })

  if (!clusterer) {
    clusterer = new MarkerClusterer({ map: mapInstance, markers, renderer: clusterRenderer, onClusterClick })
  } else {
    clusterer.clearMarkers()
    clusterer.addMarkers(markers)
  }
}

function aplicarEstiloMapa() {
  if (mapInstance) mapInstance.setOptions({ styles: isDark.value ? darkMapStyle : lightMapStyle })
}

function ajustarVista() {
  const puntos = iglesiasFiltradas.value
  if (!puntos.length || !mapInstance) return
  if (puntos.length === 1) {
    mapInstance.setCenter({ lat: Number(puntos[0].lat), lng: Number(puntos[0].lng) })
    mapInstance.setZoom(15)
    return
  }
  const bounds = new google.maps.LatLngBounds()
  puntos.forEach(p => bounds.extend({ lat: Number(p.lat), lng: Number(p.lng) }))
  mapInstance.fitBounds(bounds, 60)
}

function centrarEnMi() {
  if (!navigator.geolocation) {
    toast.add({ severity: 'warn', summary: 'Geolocalización no disponible', life: 2500 })
    return
  }
  gpsLoading.value = true
  haptic()
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const punto = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      gpsLoading.value = false
      if (!mapInstance) return
      if (!userMarker) {
        userMarker = new google.maps.Marker({ map: mapInstance, icon: iconoUbicacion(), title: 'Mi ubicación', zIndex: 9999 })
      }
      userMarker.setPosition(punto)
      mapInstance.panTo(punto)
      mapInstance.setZoom(16)
    },
    () => {
      gpsLoading.value = false
      toast.add({ severity: 'warn', summary: 'No se pudo obtener la ubicación', life: 3000 })
    },
    { enableHighAccuracy: true, timeout: 8000 }
  )
}

async function refrescar() {
  haptic()
  try {
    await iglesiaStore.fetchAll()
    toast.add({ severity: 'success', summary: 'Actualizado', life: 1500 })
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudo actualizar', life: 3000 })
  }
}

watch(iglesiasFiltradas, (nuevas, viejas) => {
  renderMarkers()
  if (nuevas.length && (!viejas || !viejas.length)) ajustarVista()
})

watch(isDark, aplicarEstiloMapa)

onMounted(async () => {
  try {
    google = await loadMaps()
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudo cargar el mapa', life: 4000 })
    return
  }

  mapInstance = new google.maps.Map(mapEl.value, {
    center: CENTRO,
    zoom: 14,
    mapTypeId: 'roadmap',
    zoomControl: true,
    mapTypeControl: false,
    scaleControl: false,
    streetViewControl: false,
    rotateControl: false,
    fullscreenControl: false,
    styles: isDark.value ? darkMapStyle : lightMapStyle,
  })
  mapInstance.addListener('click', () => { selected.value = null })
  mapListo.value = true

  try {
    await iglesiaStore.ensureLoaded()
  } catch {
    toast.add({ severity: 'error', summary: 'No se pudieron cargar las iglesias', life: 3500 })
  }
  renderMarkers()
  ajustarVista()
})

onUnmounted(() => {
  if (clusterer) clusterer.clearMarkers()
  markers.forEach(m => m.setMap(null))
  markers = []
  if (userMarker) { userMarker.setMap(null); userMarker = null }
})
</script>

<style scoped>
.mapa-view {
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
}

.mapa-topbar {
  position: absolute;
  top: 0.75rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  width: max-content;
}

.mapa-filtros {
  display: flex;
  gap: 0.25rem;
  background: var(--c-surface);
  border-radius: 99px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.18);
  padding: 0.3rem;
}

.filtro-pill {
  padding: 0.35rem 1rem;
  border-radius: 99px;
  border: none;
  background: transparent;
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--c-text-muted);
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, color 0.15s;
}

.filtro-pill--active {
  background: var(--c-primary);
  color: white;
}

.mapa-contador {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--c-text);
  background: var(--c-surface);
  padding: 0.2rem 0.7rem;
  border-radius: 99px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.mapa-container {
  flex: 1;
  width: 100%;
  height: 100%;
}

/* Leyenda */
.mapa-leyenda {
  position: absolute;
  left: 0.9rem;
  bottom: 1rem;
  z-index: 9;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  background: var(--c-surface);
  border-radius: var(--radius-md);
  padding: 0.55rem 0.7rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.18);
}

.ley-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--c-text-muted);
}

.ley-pin {
  width: 12px;
  height: 12px;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  flex-shrink: 0;
  border: 1.5px solid #fff;
  box-shadow: 0 0 0 1px rgba(0,0,0,0.08);
}

.ley-pin--verde   { background: #16a34a; }
.ley-pin--violeta { background: #7c3aed; }

.mapa-controles {
  position: absolute;
  right: 0.9rem;
  bottom: 6rem;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.ctrl-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: var(--c-surface);
  color: var(--c-primary);
  box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  transition: transform 0.12s;
}

.ctrl-btn:active { transform: scale(0.92); }
.ctrl-btn:disabled { opacity: 0.6; }

.mapa-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--c-bg);
  z-index: 5;
}

.mapa-loading-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.mapa-loading-mark {
  position: relative;
  width: 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mapa-loading-mark::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 3px solid var(--c-primary-alpha);
  border-top-color: var(--c-primary);
  animation: mapa-spin 0.8s linear infinite;
}

.mapa-loading-mark svg {
  width: 26px;
  height: 26px;
  fill: var(--c-primary);
  animation: mapa-pulse 1.4s ease-in-out infinite;
}

.mapa-loading-text {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--c-text-muted);
  letter-spacing: 0.02em;
}

@keyframes mapa-spin {
  to { transform: rotate(360deg); }
}

@keyframes mapa-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

.iglesia-card-flotante {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  right: 1rem;
  background: var(--c-surface);
  border-radius: 1rem;
  padding: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  z-index: 40;
  cursor: pointer;
}

.card-img {
  width: 56px;
  height: 56px;
  border-radius: 0.5rem;
  object-fit: cover;
  flex-shrink: 0;
}

.card-img-placeholder {
  width: 56px;
  height: 56px;
  border-radius: 0.5rem;
  background: var(--c-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-img-placeholder .pi {
  font-size: 1.5rem;
  color: var(--c-text-light);
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-nombre {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-direccion {
  font-size: 0.8rem;
  color: var(--c-text-muted);
  margin-bottom: 0.25rem;
}

.card-arrow {
  color: var(--c-text-light);
  font-size: 0.9rem;
  flex-shrink: 0;
}

.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.25s ease;
}
.slide-up-enter-from, .slide-up-leave-to {
  opacity: 0;
  transform: translateY(1rem);
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
