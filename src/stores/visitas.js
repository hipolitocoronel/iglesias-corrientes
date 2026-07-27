import { defineStore } from 'pinia'
import { ref } from 'vue'
import pb from '@/lib/pb'

export const useVisitasStore = defineStore('visitas', () => {
  const visitas = ref([])
  const loading = ref(false)

  async function fetchByIglesia(iglesiaId) {
    loading.value = true
    try {
      visitas.value = await pb.collection('visitas').getFullList({
        filter: pb.filter('iglesia = {:id}', { id: iglesiaId }),
        sort: '-fecha',
      })
    } finally {
      loading.value = false
    }
  }

  async function create(data) {
    const record = await pb.collection('visitas').create(data)
    visitas.value.unshift(record)
    return record
  }

  async function remove(id) {
    await pb.collection('visitas').delete(id)
    visitas.value = visitas.value.filter(v => v.id !== id)
  }

  function getFotoUrls(visita) {
    if (!visita.fotos?.length) return []
    return visita.fotos.map(f => pb.files.getURL(visita, f, { thumb: '600x400' }))
  }

  return { visitas, loading, fetchByIglesia, create, remove, getFotoUrls }
})
