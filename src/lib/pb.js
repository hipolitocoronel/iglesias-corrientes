import PocketBase from 'pocketbase'

const pb = new PocketBase('https://iglesias.pockethost.io')

// Evita el auto-cancelado de requests al navegar rápido entre vistas
// (si no, PocketBase cancela un getOne/getFullList en curso y parece un error).
pb.autoCancellation(false)

export default pb
