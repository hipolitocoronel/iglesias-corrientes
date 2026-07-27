import { ref } from 'vue'

const STORAGE_KEY = 'iglesias-theme'
const isDark = ref(false)

function apply(dark) {
  isDark.value = dark
  document.documentElement.classList.toggle('dark', dark)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#1a0b2e' : '#5B21B6')
}

/**
 * Inicializa el tema: usa la preferencia guardada o, si no hay,
 * respeta el `prefers-color-scheme` del sistema.
 */
export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'dark' || saved === 'light') {
    apply(saved === 'dark')
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    apply(prefersDark)
  }
}

export function useTheme() {
  function toggleTheme() {
    const next = !isDark.value
    apply(next)
    localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
  }

  return { isDark, toggleTheme }
}
