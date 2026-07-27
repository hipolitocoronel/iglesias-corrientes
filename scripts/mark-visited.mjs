import PocketBase from 'pocketbase'

const PB_URL = process.env.PB_URL || 'https://iglesias.pockethost.io'
const PB_EMAIL = process.env.SEED_EMAIL
const PB_PASSWORD = process.env.SEED_PASSWORD

if (!PB_EMAIL || !PB_PASSWORD) {
  console.error('Faltan credenciales (SEED_EMAIL / SEED_PASSWORD).')
  process.exit(1)
}

// Nombres (o parte del nombre) a marcar como visitadas, desde la línea de comandos
const objetivos = process.argv.slice(2)
if (!objetivos.length) {
  console.error('Uso: SEED_EMAIL=.. SEED_PASSWORD=.. node scripts/mark-visited.mjs "merced" "nazareno"')
  process.exit(1)
}

const pb = new PocketBase(PB_URL)
await pb.collection('users').authWithPassword(PB_EMAIL, PB_PASSWORD)

const todas = await pb.collection('iglesias').getFullList({ sort: 'nombre' })

for (const objetivo of objetivos) {
  const q = objetivo.toLowerCase()
  const encontradas = todas.filter(i => i.nombre.toLowerCase().includes(q))
  if (!encontradas.length) {
    console.warn(`   ? sin coincidencias para "${objetivo}"`)
    continue
  }
  for (const ig of encontradas) {
    try {
      await pb.collection('iglesias').update(ig.id, { visitada: true })
      console.log(`   ✓ visitada: ${ig.nombre}`)
    } catch (e) {
      console.error(`   ✗ ${ig.nombre}: ${e.message}`)
    }
  }
}
