import imageCompression from 'browser-image-compression'

/**
 * Comprime y redimensiona una imagen antes de subirla a PocketBase.
 * Pensado para fotos de celular (que suelen pesar varios MB) y uso con datos móviles.
 * Corrige orientación EXIF automáticamente.
 *
 * @param {File} file - archivo de imagen original
 * @returns {Promise<File>} archivo comprimido (o el original si algo falla)
 */
export async function compressImage(file) {
  if (!file || !file.type?.startsWith('image/')) return file

  try {
    return await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
      fileType: 'image/jpeg',
      initialQuality: 0.8,
    })
  } catch (e) {
    console.warn('No se pudo comprimir la imagen, se sube la original:', e)
    return file
  }
}
