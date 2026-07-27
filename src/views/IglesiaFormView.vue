<template>
  <div class="page">
    <div class="page-content">
      <form @submit.prevent="handleSubmit" class="form">

        <!-- Foto -->
        <div class="foto-upload" @click="fotoInput.click()">
          <img v-if="preview" :src="preview" class="foto-preview" alt="" />
          <div v-else class="foto-placeholder">
            <span class="pi pi-camera"></span>
            <span>Agregar foto</span>
            <small>Opcional</small>
          </div>
          <button v-if="preview" type="button" class="foto-cambiar" aria-label="Cambiar foto">
            <span class="pi pi-camera"></span>
          </button>
        </div>
        <input ref="fotoInput" type="file" accept="image/*" hidden @change="onFotoChange" />

        <!-- ── Datos ─────────────────────────────────── -->
        <div class="field">
          <label>Nombre <span class="req">*</span></label>
          <InputText
            v-model="form.nombre"
            placeholder="Ej. Parroquia San Francisco"
            fluid
            autofocus
          />
        </div>

        <!-- ── Ubicación ─────────────────────────────── -->
        <div class="section-head">
          <span class="pi pi-map-marker"></span>
          <h3>Ubicación</h3>
          <span class="opt">opcional</span>
        </div>

        <div class="ubic-search">
          <span class="pi pi-search ubic-search-icon"></span>
          <input
            ref="direccionInput"
            v-model="form.direccion"
            placeholder="Buscar dirección…"
            class="ubic-input"
            type="text"
          />
          <button
            type="button"
            class="ubic-gps"
            :class="{ 'ubic-gps--loading': gpsLoading }"
            @click="usarGPS"
            aria-label="Usar mi ubicación"
          >
            <span class="pi" :class="gpsLoading ? 'pi-spin pi-spinner' : 'pi-compass'"></span>
          </button>
        </div>

        <MapPicker :lat="form.lat" :lng="form.lng" @update="onMapPick" />

        <div class="ubic-status">
          <span v-if="tieneCoords" class="ubic-ok">
            <span class="pi pi-check-circle"></span> Ubicación fijada
          </span>
          <span v-else class="ubic-muted">
            <span class="pi pi-info-circle"></span> Buscá la dirección, tocá el mapa o usá GPS
          </span>
          <button type="button" class="ubic-manual" @click="showCoords = !showCoords">
            {{ showCoords ? 'Ocultar' : 'Coordenadas' }}
          </button>
        </div>

        <div v-if="showCoords" class="coords-row">
          <div class="field">
            <label>Latitud</label>
            <InputText v-model="form.lat" placeholder="-27.48" type="number" step="any" fluid />
          </div>
          <div class="field">
            <label>Longitud</label>
            <InputText v-model="form.lng" placeholder="-58.83" type="number" step="any" fluid />
          </div>
        </div>

        <!-- ── Detalles ──────────────────────────────── -->
        <div class="field">
          <label>Notas <span class="opt">opcional</span></label>
          <Textarea
            v-model="form.notas"
            placeholder="Observaciones, horarios, contacto…"
            rows="3"
            fluid
          />
        </div>

        <div class="field-check">
          <div class="field-check-text">
            <span class="pi pi-check-circle"></span>
            <label for="visitada">Ya la visitamos</label>
          </div>
          <ToggleSwitch v-model="form.visitada" input-id="visitada" />
        </div>

        <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>

        <!-- ── Acciones ──────────────────────────────── -->
        <div class="form-actions">
          <Button
            type="button"
            label="Cancelar"
            severity="secondary"
            outlined
            @click="router.back()"
          />
          <Button
            type="submit"
            :label="isEditing ? 'Guardar cambios' : 'Agregar iglesia'"
            icon="pi pi-check"
            :loading="loading"
          />
        </div>

        <div v-if="isEditing" class="danger-zone">
          <Button
            label="Eliminar iglesia"
            severity="danger"
            text
            icon="pi pi-trash"
            @click="confirmarEliminar"
          />
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { useIglesiasStore } from '@/stores/iglesias'
import { compressImage } from '@/lib/image'
import { loadMaps } from '@/lib/maps'
import { haptic } from '@/lib/haptics'
import MapPicker from '@/components/MapPicker.vue'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import ToggleSwitch from 'primevue/toggleswitch'
import Message from 'primevue/message'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const confirm = useConfirm()
const iglesiaStore = useIglesiasStore()

const isEditing = computed(() => !!route.params.id)
const fotoInput = ref(null)
const direccionInput = ref(null)
const preview = ref(null)
const fotoFile = ref(null)
const loading = ref(false)
const gpsLoading = ref(false)
const error = ref('')
const dirty = ref(false)
const guardado = ref(false)
const showCoords = ref(false)

const formReady = ref(false)

const form = ref({
  nombre: '',
  direccion: '',
  lat: '',
  lng: '',
  notas: '',
  visitada: false,
})

const tieneCoords = computed(() => form.value.lat !== '' && form.value.lng !== '')

// Marca el formulario como modificado cuando el usuario edita algún campo
watch(form, () => {
  if (formReady.value) dirty.value = true
}, { deep: true })

async function onFotoChange(e) {
  const file = e.target.files[0]
  if (!file) return
  dirty.value = true
  fotoFile.value = await compressImage(file)
  preview.value = URL.createObjectURL(fotoFile.value)
}

function onPlaceChanged(place) {
  if (!place?.geometry) return
  dirty.value = true
  form.value.direccion = place.formatted_address || place.name || form.value.direccion
  form.value.lat = place.geometry.location.lat().toFixed(6)
  form.value.lng = place.geometry.location.lng().toFixed(6)
}

async function initAutocomplete() {
  try {
    const google = await loadMaps()
    const ac = new google.maps.places.Autocomplete(direccionInput.value, {
      componentRestrictions: { country: 'ar' },
      fields: ['formatted_address', 'geometry', 'name'],
    })
    ac.addListener('place_changed', () => onPlaceChanged(ac.getPlace()))
  } catch {
    /* si Maps no carga, el input sigue siendo un campo de texto normal */
  }
}

function onMapPick({ lat, lng }) {
  dirty.value = true
  form.value.lat = lat
  form.value.lng = lng
}

function usarGPS() {
  if (!navigator.geolocation) {
    toast.add({ severity: 'warn', summary: 'Geolocalización no disponible', life: 2500 })
    return
  }
  gpsLoading.value = true
  haptic()
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.value.lat = pos.coords.latitude.toFixed(6)
      form.value.lng = pos.coords.longitude.toFixed(6)
      dirty.value = true
      gpsLoading.value = false
      toast.add({ severity: 'success', summary: 'Ubicación tomada del GPS', life: 1800 })
    },
    () => {
      gpsLoading.value = false
      toast.add({ severity: 'warn', summary: 'No se pudo obtener la ubicación', life: 3000 })
    },
    { enableHighAccuracy: true, timeout: 8000 }
  )
}

async function handleSubmit() {
  if (!form.value.nombre.trim()) {
    error.value = 'El nombre es obligatorio'
    return
  }
  error.value = ''
  loading.value = true

  try {
    const data = new FormData()
    data.append('nombre', form.value.nombre.trim())
    data.append('direccion', form.value.direccion || '')
    data.append('lat', form.value.lat || '')
    data.append('lng', form.value.lng || '')
    data.append('notas', form.value.notas || '')
    data.append('visitada', form.value.visitada)
    if (fotoFile.value) data.append('foto', fotoFile.value)

    if (isEditing.value) {
      await iglesiaStore.update(route.params.id, data)
      toast.add({ severity: 'success', summary: 'Iglesia actualizada', life: 2000 })
    } else {
      await iglesiaStore.create(data)
      toast.add({ severity: 'success', summary: 'Iglesia agregada', life: 2000 })
    }
    guardado.value = true
    router.back()
  } catch {
    error.value = 'Ocurrió un error. Intentá de nuevo.'
  } finally {
    loading.value = false
  }
}

// Aviso de cambios sin guardar al salir
onBeforeRouteLeave(() => {
  if (!dirty.value || guardado.value) return true
  return window.confirm('Tenés cambios sin guardar. ¿Salir de todos modos?')
})

function confirmarEliminar() {
  confirm.require({
    message: '¿Eliminar esta iglesia? También se borrarán todas sus visitas.',
    header: 'Eliminar iglesia',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Eliminar',
    rejectLabel: 'Cancelar',
    acceptSeverity: 'danger',
    accept: async () => {
      await iglesiaStore.remove(route.params.id)
      router.push({ name: 'lista' })
    },
  })
}

onMounted(async () => {
  if (isEditing.value) {
    const iglesia = await iglesiaStore.getById(route.params.id)
    form.value = {
      nombre: iglesia.nombre || '',
      direccion: iglesia.direccion || '',
      lat: iglesia.lat || '',
      lng: iglesia.lng || '',
      notas: iglesia.notas || '',
      visitada: iglesia.visitada || false,
    }
    if (iglesia.foto) {
      preview.value = iglesiaStore.getImageUrl(iglesia, true)
    }
  }
  // Habilita el seguimiento de cambios recién después de precargar los datos
  await nextTick()
  formReady.value = true
  initAutocomplete()
})
</script>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

/* Foto */
.foto-upload {
  position: relative;
  width: 100%;
  height: 180px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  background: var(--c-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px dashed var(--c-border-strong);
  transition: border-color 0.2s;
}

.foto-upload:active {
  border-color: var(--c-primary);
}

.foto-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.foto-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  color: var(--c-text-light);
}

.foto-placeholder .pi {
  font-size: 2rem;
}

.foto-placeholder span:nth-child(2) {
  font-size: 0.85rem;
  font-weight: 600;
}

.foto-placeholder small {
  font-size: 0.7rem;
}

.foto-cambiar {
  position: absolute;
  right: 0.6rem;
  bottom: 0.6rem;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(4px);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

/* Campos */
.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.field label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--c-text-muted);
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.req { color: var(--c-accent); }

.opt {
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
  color: var(--c-text-light);
  background: var(--c-bg);
  border: 1px solid var(--c-border);
  padding: 0.05rem 0.4rem;
  border-radius: 99px;
}

/* Cabecera de sección */
.section-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.35rem;
}

.section-head .pi {
  color: var(--c-primary);
  font-size: 0.95rem;
}

.section-head h3 {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  color: var(--c-text);
  flex: 1;
}

/* Buscador de ubicación */
.ubic-search {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--c-surface);
  border: 1.5px solid var(--c-border-strong);
  border-radius: var(--radius-md);
  padding: 0 0.5rem 0 0.85rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.ubic-search:focus-within {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px var(--c-primary-alpha);
}

.ubic-search-icon {
  color: var(--c-text-light);
  font-size: 0.9rem;
  flex-shrink: 0;
}

.ubic-input {
  flex: 1;
  border: none;
  background: transparent;
  padding: 0.7rem 0;
  font-family: var(--font-body);
  font-size: 0.95rem;
  color: var(--c-text);
  outline: none;
}

.ubic-input::placeholder { color: var(--c-text-light); }

.ubic-gps {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--c-primary-alpha);
  color: var(--c-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  transition: transform 0.12s;
}

.ubic-gps:active { transform: scale(0.9); }

/* Estado de ubicación */
.ubic-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78rem;
}

.ubic-ok {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--c-green);
  font-weight: 600;
}

.ubic-muted {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--c-text-light);
}

.ubic-manual {
  margin-left: auto;
  border: none;
  background: transparent;
  color: var(--c-primary);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  flex-shrink: 0;
}

.coords-row {
  display: flex;
  gap: 0.5rem;
}

.coords-row .field { flex: 1; }

/* Visitada */
.field-check {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: 0.85rem 1rem;
}

.field-check-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.field-check-text .pi { color: var(--c-green); }

.field-check label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--c-text);
  cursor: pointer;
}

/* Acciones */
.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.25rem;
}

.form-actions > * { flex: 1; }

.danger-zone {
  text-align: center;
  padding-top: 0.25rem;
}
</style>
