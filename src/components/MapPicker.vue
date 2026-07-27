<template>
  <div class="map-picker">
    <div ref="mapEl" class="picker-map"></div>
    <p class="picker-hint">
      <span class="pi pi-info-circle"></span>
      Tocá el mapa o arrastrá el pin para ajustar la ubicación
    </p>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { loadMaps } from '@/lib/maps'
import { useTheme } from '@/composables/useTheme'
import { lightMapStyle, darkMapStyle } from '@/lib/mapStyles'

const props = defineProps({
  lat: { type: [String, Number], default: '' },
  lng: { type: [String, Number], default: '' },
})
const emit = defineEmits(['update'])

const CENTRO_DEFECTO = { lat: -27.4806, lng: -58.8341 }
const mapEl = ref(null)
const { isDark } = useTheme()

let google = null
let map = null
let marker = null

function coordsActuales() {
  const valido = props.lat !== '' && props.lng !== '' && !isNaN(Number(props.lat)) && !isNaN(Number(props.lng))
  return valido ? { lat: Number(props.lat), lng: Number(props.lng) } : null
}

function emitir(latLng) {
  emit('update', { lat: latLng.lat().toFixed(6), lng: latLng.lng().toFixed(6) })
}

function ponerMarcador(pos) {
  if (!marker) {
    marker = new google.maps.Marker({ map, position: pos, draggable: true })
    marker.addListener('dragend', (e) => emitir(e.latLng))
  } else {
    marker.setPosition(pos)
  }
}

onMounted(async () => {
  google = await loadMaps()
  const inicial = coordsActuales()
  map = new google.maps.Map(mapEl.value, {
    center: inicial || CENTRO_DEFECTO,
    zoom: 15,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    rotateControl: false,
    zoomControl: true,
    styles: isDark.value ? darkMapStyle : lightMapStyle,
  })
  if (inicial) ponerMarcador(inicial)
  map.addListener('click', (e) => {
    ponerMarcador({ lat: e.latLng.lat(), lng: e.latLng.lng() })
    emitir(e.latLng)
  })
})

// Si las coordenadas cambian desde afuera (GPS, autocompletado), reflejarlo
watch(() => [props.lat, props.lng], () => {
  const pos = coordsActuales()
  if (pos && map) {
    ponerMarcador(pos)
    map.panTo(pos)
  }
})

watch(isDark, () => {
  if (map) map.setOptions({ styles: isDark.value ? darkMapStyle : lightMapStyle })
})

onUnmounted(() => {
  if (marker) { marker.setMap(null); marker = null }
})
</script>

<style scoped>
.map-picker {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.picker-map {
  width: 100%;
  height: 200px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--c-border);
}

.picker-hint {
  font-size: 0.72rem;
  color: var(--c-text-light);
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
</style>
