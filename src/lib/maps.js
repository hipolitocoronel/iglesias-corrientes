import { setOptions, importLibrary } from '@googlemaps/js-api-loader'

setOptions({
  key: import.meta.env.VITE_GOOGLE_MAPS_KEY,
  v: 'weekly',
})

let promesa = null

/**
 * Carga la API de Google Maps (una sola vez) con las librerías que usa la app.
 * Devuelve el objeto `google` global ya inicializado.
 */
export function loadMaps() {
  if (!promesa) {
    promesa = Promise.all([
      importLibrary('maps'),
      importLibrary('marker'),
      importLibrary('places'),
      importLibrary('core'),
    ]).then(() => window.google)
  }
  return promesa
}
