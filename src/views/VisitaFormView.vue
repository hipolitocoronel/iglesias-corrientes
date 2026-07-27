<template>
  <div class="page">
    <div class="page-content">
      <form @submit.prevent="handleSubmit" class="form">

        <!-- Fecha -->
        <div class="field">
          <label>Fecha de la visita *</label>
          <DatePicker
            v-model="form.fecha"
            dateFormat="dd/mm/yy"
            :maxDate="hoy"
            showIcon
            fluid
            required
          />
        </div>

        <!-- Notas -->
        <div class="field">
          <label>Notas</label>
          <Textarea
            v-model="form.notas"
            placeholder="¿Cómo estuvo la misa? ¿Quién celebró? ¿La homilía? …"
            rows="4"
            fluid
          />
        </div>

        <!-- Fotos -->
        <div class="field">
          <label>Fotos</label>
          <div class="fotos-grid">
            <div
              v-for="(prev, i) in previews"
              :key="i"
              class="foto-item"
            >
              <img :src="prev" alt="" class="foto-thumb" />
              <Button
                icon="pi pi-times"
                rounded
                text
                severity="danger"
                size="small"
                class="foto-remove"
                type="button"
                @click="removeFoto(i)"
              />
            </div>
            <div class="foto-add" @click="fotosInput.click()">
              <span class="pi pi-plus"></span>
            </div>
          </div>
          <input
            ref="fotosInput"
            type="file"
            accept="image/*"
            multiple
            hidden
            @change="onFotosChange"
          />
        </div>

        <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>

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
            label="Registrar visita"
            icon="pi pi-check"
            :loading="loading"
          />
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useVisitasStore } from '@/stores/visitas'
import { useIglesiasStore } from '@/stores/iglesias'
import { compressImage } from '@/lib/image'
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const visitasStore = useVisitasStore()
const iglesiaStore = useIglesiasStore()

const hoy = new Date()
const fotosInput = ref(null)
const loading = ref(false)
const error = ref('')
const previews = ref([])
const fotosFiles = ref([])
const guardado = ref(false)

const form = ref({
  fecha: new Date(),
  notas: '',
})

async function onFotosChange(e) {
  const files = Array.from(e.target.files)
  e.target.value = ''
  for (const f of files) {
    const comprimida = await compressImage(f)
    fotosFiles.value.push(comprimida)
    previews.value.push(URL.createObjectURL(comprimida))
  }
}

function removeFoto(i) {
  fotosFiles.value.splice(i, 1)
  previews.value.splice(i, 1)
}

const dirty = () => !!form.value.notas.trim() || fotosFiles.value.length > 0

onBeforeRouteLeave(() => {
  if (!dirty() || guardado.value) return true
  return window.confirm('Tenés una visita sin registrar. ¿Salir de todos modos?')
})

async function handleSubmit() {
  if (!form.value.fecha) {
    error.value = 'La fecha es obligatoria'
    return
  }
  error.value = ''
  loading.value = true

  try {
    const data = new FormData()
    data.append('iglesia', route.params.id)
    data.append('fecha', form.value.fecha.toISOString().split('T')[0])
    data.append('notas', form.value.notas || '')
    fotosFiles.value.forEach(f => data.append('fotos', f))

    await visitasStore.create(data)

    // Si aún no estaba marcada como visitada, marcarla
    const iglesia = iglesiaStore.iglesias.find(i => i.id === route.params.id)
    if (iglesia && !iglesia.visitada) {
      await iglesiaStore.toggleVisitada(route.params.id, true)
    }

    guardado.value = true
    toast.add({ severity: 'success', summary: '¡Visita registrada!', life: 2000 })
    router.back()
  } catch {
    error.value = 'Ocurrió un error. Intentá de nuevo.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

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
}

.fotos-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.foto-item {
  position: relative;
  width: 80px;
  height: 80px;
}

.foto-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-sm);
}

.foto-remove {
  position: absolute;
  top: -0.4rem;
  right: -0.4rem;
  width: 22px !important;
  height: 22px !important;
  background: white !important;
  box-shadow: var(--shadow-sm);
}

.foto-add {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-sm);
  border: 2px dashed var(--c-border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--c-text-light);
  font-size: 1.4rem;
  background: var(--c-bg);
  transition: border-color 0.2s, color 0.2s;
}

.foto-add:active {
  border-color: var(--c-primary);
  color: var(--c-primary);
}

.form-actions {
  display: flex;
  gap: 0.75rem;
}

.form-actions > * { flex: 1; }
</style>
