import PocketBase from 'pocketbase'

// ── Configuración ───────────────────────────────────────────────────
const PB_URL = process.env.PB_URL || 'https://iglesias.pockethost.io'
const PB_EMAIL = process.env.SEED_EMAIL
const PB_PASSWORD = process.env.SEED_PASSWORD
const MAPS_KEY = process.env.GOOGLE_MAPS_KEY || process.env.VITE_GOOGLE_MAPS_KEY

if (!PB_EMAIL || !PB_PASSWORD) {
  console.error('Faltan credenciales. Ejecutá:\n  SEED_EMAIL=tu@email.com SEED_PASSWORD=tu-clave GOOGLE_MAPS_KEY=tu-key node scripts/seed.mjs')
  process.exit(1)
}

const pb = new PocketBase(PB_URL)
await pb.collection('users').authWithPassword(PB_EMAIL, PB_PASSWORD)

// ── Listado católico verificado (Arquidiócesis de Corrientes) ────────
// Fuente: arzcorrientes.org.ar (decanatos 4 a 8, ciudad de Corrientes) +
// artículo "Las siete iglesias históricas de Corrientes".
// Las coordenadas de las históricas/centrales van cargadas; el resto se
// geocodifican automáticamente desde la dirección (si hay GOOGLE_MAPS_KEY).
const iglesias = [
  // ── Decanato 4 · Centro histórico ─────────────────────────────────
  {
    nombre: 'Catedral Nuestra Señora del Rosario',
    direccion: 'Hipólito Yrigoyen 1572',
    lat: -27.4692, lng: -58.8338,
    notas: 'Catedral Metropolitana, frente a la Plaza Cabral. Construcción iniciada en 1854 (fray Nepomuceno Alegre), de tres naves. Elevada a catedral en 1961. Alberga el Panteón de los Próceres Correntinos. Monumento Histórico Provincial.',
  },
  {
    nombre: 'Santísima Cruz de los Milagros',
    direccion: 'Buenos Aires 1353',
    lat: -27.4680, lng: -58.8313,
    notas: 'Santuario Arquidiocesano frente a la Plaza de la Cruz. Custodia la Cruz de urunday de 3,75 m, con tradición milagrosa desde la fundación de la ciudad (1588). Estilo románico, consagrada en 1897. Lugar Histórico Nacional.',
  },
  {
    nombre: 'Parroquia San Francisco Solano',
    direccion: 'Mendoza 468',
    lat: -27.4728, lng: -58.8316,
    notas: 'Junto al Convento Franciscano. Iniciada en 1861 (proyecto de Nicolás del Grosso). Retablo mayor de madera tallada y dorada a la hoja con tallas del siglo XVIII. Monumento Histórico Provincial.',
  },
  {
    nombre: 'Parroquia Nuestra Señora de la Merced',
    direccion: '25 de Mayo 802',
    lat: -27.4719, lng: -58.8331,
    notas: 'Frente a la Plaza 25 de Mayo. Origen en el siglo XVII sobre una antigua ermita. Retablos de madera tallada con incrustaciones doradas del siglo XIX. Monumento Histórico Nacional (1989).',
  },
  {
    nombre: 'Iglesia Jesús Nazareno',
    direccion: 'Carlos Pellegrini 1558',
    lat: -27.4718, lng: -58.8282,
    notas: 'Construida entre 1928 y 1932 por iniciativa privada. Sincretismo románico-neogótico, tres naves, ornamentación en mármol de Carrara. Joya arquitectónica que conserva su estado original.',
  },
  {
    nombre: 'Iglesia María Auxiliadora',
    direccion: 'San Juan 783',
    lat: -27.4718, lng: -58.8325,
    notas: 'Junto al Colegio Salesiano (fundado en 1927). Templo actual habilitado en 1950, estilo colonial hispanoamericano tardío. Centro de la labor pastoral y educativa salesiana.',
  },
  {
    nombre: 'Iglesia Santa Rita',
    direccion: 'Bolívar y Córdoba',
    lat: -27.4735, lng: -58.8303,
    notas: 'Capilla neogótica de 1886, parte del antiguo Hospital de Mujeres. Altar consagrado en 1897. Dedicada a Santa Rita de Casia, "patrona de lo imposible"; gran devoción popular.',
  },

  // ── Decanato 5 ────────────────────────────────────────────────────
  {
    nombre: 'Parroquia Nuestra Señora de Pompeya',
    direccion: 'Av. Gobernador Ruiz 2265',
    lat: -27.4827, lng: -58.8178,
    notas: 'Administrada por los Padres Capuchinos.',
  },
  {
    nombre: 'Parroquia Santa Rosa de Lima',
    direccion: 'Ituzaingó 1580',
    lat: -27.4764, lng: -58.8253,
    notas: 'Dedicada a Santa Rosa de Lima, patrona de América.',
  },
  {
    nombre: 'Parroquia San Juan Bautista',
    direccion: 'Miguel Guelabert 389',
    lat: -27.4767, lng: -58.8202,
    notas: '',
  },
  {
    nombre: 'Parroquia Sagrado Corazón de Jesús',
    direccion: 'Av. República del Líbano 250',
    lat: -27.4895, lng: -58.8161,
    notas: '',
  },
  {
    nombre: 'Vicaría San Pablo',
    direccion: 'General Paz 2002',
    notas: 'Vicaría vinculada al Seminario.',
  },

  // ── Decanato 6 ────────────────────────────────────────────────────
  {
    nombre: 'Parroquia Santa Teresita del Niño Jesús',
    direccion: 'Av. Vidal 2115',
    lat: -27.4779, lng: -58.8254,
    notas: 'Dedicada a Santa Teresita del Niño Jesús.',
  },
  {
    nombre: 'Parroquia San Roque de Montpellier',
    direccion: '',
    notas: 'Dedicada a San Roque, muy venerado en Corrientes.',
  },
  { nombre: 'Parroquia San Pantaleón', direccion: '', notas: '' },
  { nombre: 'Parroquia Santa Lucía', direccion: '', notas: '' },
  { nombre: 'Parroquia Inmaculado Corazón de María', direccion: '', notas: '' },
  { nombre: 'Parroquia Jesús Misericordioso', direccion: '', notas: '' },
  { nombre: 'Parroquia Nuestra Señora del Valle', direccion: '', notas: '' },

  // ── Decanato 7 ────────────────────────────────────────────────────
  { nombre: 'Parroquia San Benito', direccion: 'Necochea 310', notas: '' },
  { nombre: 'Parroquia San Pío X', direccion: 'Mons. Arguello 2665', notas: '' },
  {
    nombre: 'Parroquia Nuestra Señora de Itatí',
    direccion: '',
    notas: 'Dedicada a la Virgen de Itatí, patrona de Corrientes.',
  },
  { nombre: 'Parroquia Santa María, Reina', direccion: 'Asunción y José Hernández', notas: '' },
  {
    nombre: 'Parroquia Nuestra Señora del Perpetuo Socorro',
    direccion: 'Cosquín y 2 de Abril, Barrio 368 Viviendas',
    notas: '',
  },
  {
    nombre: 'Parroquia San Roque González',
    direccion: 'Comechingones y Pedro Crespo',
    notas: 'Dedicada a San Roque González de Santa Cruz, mártir jesuita.',
  },
  {
    nombre: 'Parroquia Nuestra Señora de Fátima',
    direccion: 'Barrio Villa Juan de Vera',
    notas: '',
  },

  // ── Decanato 8 ────────────────────────────────────────────────────
  { nombre: 'Parroquia Cristo Obrero', direccion: 'Cristo Obrero s/n', notas: '' },
  { nombre: 'Parroquia Niño Jesús', direccion: 'Pasaje Niño Jesús 1048', notas: '' },
  {
    nombre: 'Parroquia Nuestra Señora del Rosario de San Nicolás',
    direccion: 'Nity Cigersa y Cambá Punta',
    notas: '',
  },
  { nombre: 'Parroquia San Jerónimo', direccion: 'Caracas y Domingo Lastra', notas: '' },
  { nombre: 'Parroquia Santa María de los Ángeles', direccion: 'Monteagudo y Valentín Gómez', notas: '' },
  { nombre: 'Centro Pastoral San Ramón Nonato', direccion: 'Quinquela Martín', notas: 'Centro pastoral.' },
  { nombre: 'Centro Pastoral San José Obrero', direccion: 'Belgrano y Araoz', notas: 'Centro pastoral.' },
]

// ── Geocodificación (Google Geocoding API) ───────────────────────────
// Con dirección: geocodifica la dirección (lo más preciso).
// Sin dirección: busca por nombre de la parroquia en la capital.
// Marca `precise=false` cuando Google devuelve APPROXIMATE (cae al centro).
async function geocode(iglesia) {
  if (!MAPS_KEY) return null
  const consulta = iglesia.direccion
    ? `${iglesia.direccion}, Corrientes Capital, Corrientes, Argentina`
    : `${iglesia.nombre}, Corrientes, Argentina`
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(consulta)}&region=ar&key=${MAPS_KEY}`
  try {
    const res = await fetch(url)
    const data = await res.json()
    if (data.status === 'OK' && data.results?.[0]) {
      const r0 = data.results[0]
      const loc = r0.geometry.location
      const tipo = r0.geometry.location_type // ROOFTOP | RANGE_INTERPOLATED | GEOMETRIC_CENTER | APPROXIMATE
      return {
        lat: Number(loc.lat.toFixed(6)),
        lng: Number(loc.lng.toFixed(6)),
        tipo,
        precise: tipo !== 'APPROXIMATE',
      }
    }
    console.warn(`   geocode "${iglesia.nombre}": ${data.status}${data.error_message ? ' — ' + data.error_message : ''}`)
  } catch (e) {
    console.warn(`   geocode "${iglesia.nombre}": ${e.message}`)
  }
  return null
}

// Normaliza el nombre para hacer upsert tolerante a prefijos/acentos
function norm(s) {
  return (s || '')
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(parroquia|iglesia|capilla|basilica|catedral|santuario|vicaria|centro pastoral)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
}

// ── Ejecución ────────────────────────────────────────────────────────
if (!MAPS_KEY) {
  console.warn('⚠ Sin GOOGLE_MAPS_KEY: se cargan sin coordenadas las que no las traigan a mano.\n')
}

const existentes = await pb.collection('iglesias').getFullList()
const porNombre = new Map(existentes.map(r => [norm(r.nombre), r]))

let creadas = 0, actualizadas = 0, fallidas = 0, geocodificadas = 0

const dudosas = []

for (const ig of iglesias) {
  // Coordenadas: geocodificación precisa > coord a mano (fallback) > geocode aproximado
  let lat = null, lng = null, marca = ''
  const geo = await geocode(ig)
  if (geo?.precise) {
    lat = geo.lat; lng = geo.lng; marca = geo.tipo; geocodificadas++
  } else if (ig.lat != null && ig.lng != null) {
    lat = ig.lat; lng = ig.lng; marca = 'manual'
  } else if (geo) {
    lat = geo.lat; lng = geo.lng; marca = geo.tipo; geocodificadas++
    dudosas.push(ig.nombre)
  }

  const base = {
    nombre: ig.nombre,
    direccion: ig.direccion || '',
    notas: ig.notas || '',
  }

  try {
    const existente = porNombre.get(norm(ig.nombre))
    if (existente) {
      const patch = { ...base }
      // Sobrescribir coordenadas (corrección); NO se toca "visitada"
      if (lat != null && lng != null) { patch.lat = lat; patch.lng = lng }
      await pb.collection('iglesias').update(existente.id, patch)
      console.log(`   ~ actualizada: ${ig.nombre}${marca ? '  [' + marca + ']' : ''}`)
      actualizadas++
    } else {
      await pb.collection('iglesias').create({
        ...base,
        lat: lat ?? '', lng: lng ?? '',
        visitada: false,
      })
      console.log(`   + creada: ${ig.nombre}`)
      creadas++
    }
  } catch (e) {
    console.error(`   ✗ ${ig.nombre}: ${e.message}`)
    fallidas++
  }
}

// Registros existentes que NO están en el listado católico verificado
const verificadas = new Set(iglesias.map(i => norm(i.nombre)))
const sobrantes = existentes.filter(r => !verificadas.has(norm(r.nombre)))

console.log(`\nResumen: ${creadas} creadas, ${actualizadas} actualizadas, ${fallidas} fallidas, ${geocodificadas} geocodificadas.`)

if (dudosas.length) {
  console.log('\n⚠ Ubicación DUDOSA (Google solo pudo aproximar; verificá el pin en la app):')
  dudosas.forEach(n => console.log(`   ? ${n}`))
}

if (sobrantes.length) {
  const purgar = process.argv.includes('--purge')
  console.log(`\n⚠ Registros existentes que NO están en el listado católico verificado${purgar ? ' (se van a BORRAR)' : ''}:`)
  for (const r of sobrantes) {
    if (purgar) {
      // Intentar limpiar visitas primero (si la colección lo permite); no debe bloquear
      try {
        const visitas = await pb.collection('visitas').getFullList({
          filter: pb.filter('iglesia = {:id}', { id: r.id }),
        })
        for (const v of visitas) await pb.collection('visitas').delete(v.id)
      } catch {
        /* sin permiso de lectura en visitas o sin visitas: seguimos igual */
      }
      try {
        await pb.collection('iglesias').delete(r.id)
        console.log(`   ✗ borrada: ${r.nombre}`)
      } catch (e) {
        console.error(`   ! no se pudo borrar ${r.nombre}: ${e.message}`)
      }
    } else {
      console.log(`   - ${r.nombre}  (id: ${r.id})   → corré con --purge para borrarlas`)
    }
  }
}
