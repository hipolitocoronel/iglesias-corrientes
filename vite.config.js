import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Iglesias Corrientes',
        short_name: 'Iglesias',
        description: 'Recorrido y seguimiento de iglesias de Corrientes Capital',
        lang: 'es',
        theme_color: '#5B21B6',
        background_color: '#17131F',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Cachea el mapa/tiles y las imágenes de PocketBase para uso offline
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://iglesias.pockethost.io',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pocketbase',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
          {
            urlPattern: ({ url }) => url.host.includes('googleapis.com') || url.host.includes('gstatic.com'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-maps',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
