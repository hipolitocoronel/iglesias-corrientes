// Estilo claro: oculta POIs de negocios y transporte para un mapa más limpio
export const lightMapStyle = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
]

// Estilo oscuro, coherente con el modo oscuro de la app
export const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1f1a29' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9a90ac' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#17131f' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#5b5170' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#c4b5fd' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1a2b1e' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#2c2539' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#8a7fa0' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#352d45' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#4c3f66' }] },
  { featureType: 'road.local', elementType: 'labels.text.fill', stylers: [{ color: '#6b6180' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1626' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3d3d5c' }] },
]
