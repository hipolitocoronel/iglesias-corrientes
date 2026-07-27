import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import { definePreset } from '@primeuix/themes'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import 'primeicons/primeicons.css'
import router from './router'
import App from './App.vue'
import './assets/main.css'
import { initTheme } from './composables/useTheme'

initTheme()

const IglesiaTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#8b5cf6',
      600: '#7c3aed',
      700: '#6d28d9',
      800: '#5b21b6',
      900: '#4c1d95',
      950: '#2e1065',
    },
    colorScheme: {
      light: {
        surface: {
          0:   '#ffffff',
          50:  '#faf8f5',
          100: '#f3ede6',
          200: '#eae4dc',
          300: '#d6cdbf',
          400: '#b9a99a',
          500: '#9c897a',
          600: '#7a6a5d',
          700: '#5c4f44',
          800: '#3d342c',
          900: '#1c1917',
          950: '#0c0a09',
        },
      },
    },
  },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: IglesiaTheme,
    options: {
      darkModeSelector: '.dark',
      cssLayer: false,
    },
  },
})
app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')
