import PocketBase from 'pocketbase'

const PB_URL = process.env.PB_URL || 'https://iglesias.pockethost.io'
const PB_EMAIL = process.env.SEED_EMAIL
const PB_PASSWORD = process.env.SEED_PASSWORD

if (!PB_EMAIL || !PB_PASSWORD) {
  console.error('Faltan credenciales (SEED_EMAIL / SEED_PASSWORD).')
  process.exit(1)
}

const FORCE = process.argv.includes('--force')

// Imágenes verificadas de Wikimedia Commons (licencia libre).
// La clave es el nombre normalizado exacto de la iglesia.
const fotos = [
  {
    match: 'nuestrasenoradelrosario',
    nombre: 'Catedral Nuestra Señora del Rosario',
    file: 'Iglesia Catedral, Corrientes.jpg',
  },
  {
    match: 'santisimacruzdelosmilagros',
    nombre: 'Santísima Cruz de los Milagros',
    file: 'Parroquia Santísima Cruz de los Milagros.JPG',
  },
  {
    match: 'nuestrasenoradelamerced',
    nombre: 'Nuestra Señora de la Merced',
    file: 'Conjunto Urbano Plaza 25 de Mayo 03.JPG',
  },
]

function norm(s) {
  return (s || '')
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(parroquia|iglesia|capilla|basilica|catedral|santuario|vicaria|centro pastoral)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
}

const UA = 'IglesiasCorrientesApp/0.1 (https://iglesias.pockethost.io; contacto personal)'
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// Miniatura oficial de Wikimedia Commons por nombre de archivo (resuelve el hash)
function thumbUrl(file, width = 900) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`
}

async function descargar(url, intentos = 2) {
  for (let i = 0; i < intentos; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (res.ok) return Buffer.from(await res.arrayBuffer())
    if (res.status === 429 && i < intentos - 1) { await sleep(5000); continue }
    throw new Error(`HTTP ${res.status}`)
  }
}

const pb = new PocketBase(PB_URL)
await pb.collection('users').authWithPassword(PB_EMAIL, PB_PASSWORD)

const todas = await pb.collection('iglesias').getFullList()
const porMatch = new Map(todas.map(r => [norm(r.nombre), r]))

for (const f of fotos) {
  const rec = porMatch.get(f.match)
  if (!rec) { console.warn(`   ? no encontré la iglesia: ${f.nombre}`); continue }
  if (rec.foto && !FORCE) { console.log(`   = ya tiene foto: ${rec.nombre} (usá --force para reemplazar)`); continue }

  try {
    const buf = await descargar(thumbUrl(f.file, 900))
    const blob = new Blob([buf], { type: 'image/jpeg' })
    const fd = new FormData()
    fd.append('foto', blob, 'foto.jpg')
    await pb.collection('iglesias').update(rec.id, fd)
    console.log(`   ✓ foto cargada: ${rec.nombre}  (${(buf.length / 1024).toFixed(0)} KB)`)
  } catch (e) {
    console.error(`   ✗ ${f.nombre}: ${e.message}`)
  }
  await sleep(1500) // cortesía con Wikimedia
}

console.log('\nListo.')
