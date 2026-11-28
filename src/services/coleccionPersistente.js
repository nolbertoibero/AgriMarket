import { reactive, watch } from 'vue'
import { cache } from './CacheService.js'

/**
 * Crea una lista REACTIVA de Vue que se guarda sola en la caché.
 *
 * - Cada vez que la lista cambia (agregar, editar, borrar) se escribe en localStorage.
 * - Si otra pestaña del navegador modifica la misma clave, esta pestaña se actualiza
 *   automáticamente (evento "storage"). Así se puede abrir una pestaña como consumidor
 *   y otra como productor y ver llegar las solicitudes en tiempo real.
 *
 * @param {string} clave Clave lógica en la caché.
 * @param {Array} [inicial] Valor si la clave aún no existe.
 * @returns {{ items: Array }} Objeto reactivo con la propiedad "items".
 */
export function crearColeccionPersistente(clave, inicial = []) {
  const estado = reactive({ items: cache.leer(clave, inicial) })
  let ultimoGuardado = JSON.stringify(estado.items)

  // Guardar en la caché cuando cambia la lista (solo si realmente cambió el contenido)
  watch(
    () => estado.items,
    (items) => {
      const texto = JSON.stringify(items)
      if (texto === ultimoGuardado) return
      ultimoGuardado = texto
      if (!cache.escribir(clave, items)) {
        window.dispatchEvent(new CustomEvent('agrimarket:cache-llena'))
      }
    },
    { deep: true }
  )

  // Escuchar cambios hechos desde otras pestañas
  window.addEventListener('storage', (evento) => {
    if (evento.key !== cache.claveReal(clave)) return
    const nuevo = evento.newValue ?? '[]'
    if (nuevo === ultimoGuardado) return
    ultimoGuardado = nuevo
    try {
      estado.items = JSON.parse(nuevo)
    } catch {
      /* valor dañado: se ignora */
    }
  })

  return estado
}

/**
 * Genera un identificador corto y único.
 * @param {string} prefijo Prefijo legible (ej.: "prod").
 * @returns {string}
 */
export function generarId(prefijo) {
  return `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
