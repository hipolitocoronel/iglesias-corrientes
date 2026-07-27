import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import pb from '@/lib/pb'

export const useAuthStore = defineStore('auth', () => {
  const model = ref(pb.authStore.model)
  const isLoggedIn = computed(() => pb.authStore.isValid)

  pb.authStore.onChange((token, record) => {
    model.value = record
  })

  async function login(email, password) {
    await pb.collection('users').authWithPassword(email, password)
    model.value = pb.authStore.model
  }

  function logout() {
    pb.authStore.clear()
    model.value = null
  }

  return { model, isLoggedIn, login, logout }
})
