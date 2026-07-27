import PocketBase from 'pocketbase'

const PB_URL = process.env.PB_URL || 'https://iglesias.pockethost.io'
const PB_EMAIL = process.env.SEED_EMAIL
const PB_PASSWORD = process.env.SEED_PASSWORD

if (!PB_EMAIL || !PB_PASSWORD) {
  console.error('Faltan credenciales. Ejecutá:\n  SEED_EMAIL=tu@email.com SEED_PASSWORD=tu-clave node scripts/seed.mjs')
  process.exit(1)
}

const pb = new PocketBase(PB_URL)

await pb.collection('users').authWithPassword(PB_EMAIL, PB_PASSWORD)

const iglesias = [
  // ── Circuito histórico ──────────────────────────────────────────
  {
    nombre: 'Catedral Nuestra Señora del Rosario',
    denominacion: 'Católica',
    direccion: 'Hipólito Yrigoyen 1572',
    lat: -27.4692,
    lng: -58.8338,
    notas: 'Catedral basílica de la arquidiócesis. Construida entre 1854 y 1863. Frente a la Plaza Juan Ramón Vidal.',
    visitada: false,
  },
  {
    nombre: 'Parroquia Santísima Cruz de los Milagros',
    denominacion: 'Católica',
    direccion: 'Belgrano 888',
    lat: -27.4680,
    lng: -58.8313,
    notas: 'Custodia la Cruz de Madera desde la fundación de la ciudad en 1588. Frente a la Plaza La Cruz. Mayor carga simbólica del circuito.',
    visitada: false,
  },
  {
    nombre: 'Parroquia San Francisco Solano',
    denominacion: 'Católica',
    direccion: 'Mendoza 420',
    lat: -27.4728,
    lng: -58.8316,
    notas: 'Orden franciscana presente desde 1589. Conserva ala del antiguo convento y arte sacro jesuítico-guaraní.',
    visitada: false,
  },
  {
    nombre: 'Parroquia Nuestra Señora de la Merced',
    denominacion: 'Católica',
    direccion: '25 de Mayo 802',
    lat: -27.4719,
    lng: -58.8331,
    notas: 'Monumento Histórico Nacional. Ubicada sobre el antiguo cementerio de la ciudad. Posee órgano de tubos histórico.',
    visitada: false,
  },
  {
    nombre: 'Iglesia Jesús Nazareno',
    denominacion: 'Católica',
    direccion: 'Carlos Pellegrini 1558',
    lat: -27.4718,
    lng: -58.8282,
    notas: 'Donada por la familia Castagnino. Destaca por su fachada detallada. Parte del circuito histórico.',
    visitada: false,
  },
  {
    nombre: 'Iglesia María Auxiliadora',
    denominacion: 'Católica',
    direccion: 'San Juan 783',
    lat: -27.4718,
    lng: -58.8325,
    notas: 'Presencia salesiana en Corrientes. Centro de devoción juvenil y educativa.',
    visitada: false,
  },
  {
    nombre: 'Iglesia Santa Rita',
    denominacion: 'Católica',
    direccion: 'Bolívar y Córdoba',
    lat: -27.4735,
    lng: -58.8303,
    notas: 'Dedicada a la "Patrona de lo Imposible". Centro de devoción popular masiva.',
    visitada: false,
  },
  // ── Otras católicas ─────────────────────────────────────────────
  {
    nombre: 'Parroquia Nuestra Señora de Pompeya',
    denominacion: 'Católica',
    direccion: 'Av. Gobernador Ruiz 2665',
    lat: -27.4827,
    lng: -58.8178,
    notas: 'Administrada por los Padres Capuchinos.',
    visitada: false,
  },
  {
    nombre: 'Parroquia San Juan Bautista',
    denominacion: 'Católica',
    direccion: 'Gobernador Gelabert 300',
    lat: -27.4767,
    lng: -58.8202,
    notas: '',
    visitada: false,
  },
  {
    nombre: 'Parroquia Santa Teresita del Niño Jesús',
    denominacion: 'Católica',
    direccion: 'Av. Vidal 2115',
    lat: -27.4779,
    lng: -58.8254,
    notas: '',
    visitada: false,
  },
  {
    nombre: 'Parroquia Santa Rosa de Lima',
    denominacion: 'Católica',
    direccion: 'Ituzaingó 1580',
    lat: -27.4764,
    lng: -58.8253,
    notas: '',
    visitada: false,
  },
  {
    nombre: 'Parroquia Sagrado Corazón de Jesús',
    denominacion: 'Católica',
    direccion: 'Av. República del Líbano 250',
    lat: -27.4895,
    lng: -58.8161,
    notas: '',
    visitada: false,
  },
  // ── Evangélicas / Protestantes ──────────────────────────────────
  {
    nombre: 'Iglesia Alianza Cristiana y Misionera',
    denominacion: 'Alianza Cristiana',
    direccion: 'Las Piedras 1575',
    lat: -27.4720,
    lng: -58.8205,
    notas: '',
    visitada: false,
  },
  {
    nombre: 'Iglesia Evangélica Pentecostal Monte de los Olivos',
    denominacion: 'Pentecostal',
    direccion: 'Lavalle 3806',
    lat: -27.4889,
    lng: -58.8143,
    notas: '',
    visitada: false,
  },
  {
    nombre: 'Iglesia Evangélica Asamblea de Dios',
    denominacion: 'Pentecostal',
    direccion: 'Av. Ferre 1771',
    lat: -27.4779,
    lng: -58.8289,
    notas: 'Asamblea de Dios Corrientes.',
    visitada: false,
  },
  {
    nombre: 'Iglesia Renacer Congregación Cristiana',
    denominacion: 'Evangélica',
    direccion: 'José Darragueira 2258',
    lat: -27.4777,
    lng: -58.8217,
    notas: '',
    visitada: false,
  },
]

console.log(`Insertando ${iglesias.length} iglesias...`)

let ok = 0
let fail = 0

for (const iglesia of iglesias) {
  try {
    await pb.collection('iglesias').create(iglesia)
    console.log(`  ✓ ${iglesia.nombre}`)
    ok++
  } catch (e) {
    console.error(`  ✗ ${iglesia.nombre}: ${e.message}`)
    fail++
  }
}

console.log(`\nListo: ${ok} insertadas, ${fail} fallidas.`)
