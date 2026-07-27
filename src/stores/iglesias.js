import { defineStore } from 'pinia'
import { ref } from 'vue'
import pb from '@/lib/pb'

export const useIglesiasStore = defineStore('iglesias', () => {
  const iglesias = ref([])
  const loading = ref(false)
  const error = ref(null)
  const loaded = ref(false)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      iglesias.value = await pb.collection('iglesias').getFullList({
        sort: 'nombre',
      })
      loaded.value = true
    } catch (e) {
      error.value = e
      throw e
    } finally {
      loading.value = false
    }
  }

  // Carga los datos solo si aún no se cargaron (cache). Fuerza recarga con { force: true }.
  async function ensureLoaded({ force = false } = {}) {
    if (loaded.value && !force) return
    await fetchAll()
  }

  async function getById(id) {
    return pb.collection('iglesias').getOne(id)
  }

  async function create(data) {
    const record = await pb.collection('iglesias').create(data)
    iglesias.value.push(record)
    iglesias.value.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    return record
  }

  async function update(id, data) {
    const record = await pb.collection('iglesias').update(id, data)
    const idx = iglesias.value.findIndex(i => i.id === id)
    if (idx !== -1) iglesias.value[idx] = record
    return record
  }

  async function remove(id) {
    await pb.collection('iglesias').delete(id)
    iglesias.value = iglesias.value.filter(i => i.id !== id)
  }

  // Update optimista: refleja el cambio al instante y revierte si el servidor falla.
  async function toggleVisitada(id, visitada) {
    const idx = iglesias.value.findIndex(i => i.id === id)
    const prev = idx !== -1 ? iglesias.value[idx].visitada : undefined
    if (idx !== -1) iglesias.value[idx] = { ...iglesias.value[idx], visitada }
    try {
      return await update(id, { visitada })
    } catch (e) {
      if (idx !== -1 && prev !== undefined) {
        iglesias.value[idx] = { ...iglesias.value[idx], visitada: prev }
      }
      throw e
    }
  }

  function getImageUrl(iglesia, thumb = false) {
    if (!iglesia.foto) return null
    return pb.files.getUrl(iglesia, iglesia.foto, thumb ? { thumb: '400x300' } : {})
  }

  return {
    iglesias, loading, error, loaded,
    fetchAll, ensureLoaded, getById, create, update, remove, toggleVisitada, getImageUrl,
  }
})
