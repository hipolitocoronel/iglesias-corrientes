/**
 * Feedback háptico liviano para acciones táctiles (donde el dispositivo lo soporte).
 * @param {number|number[]} pattern - duración en ms o patrón de vibración
 */
export function haptic(pattern = 10) {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(pattern)
    } catch {
      /* no-op */
    }
  }
}
