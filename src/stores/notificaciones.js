import { computed } from 'vue'
import { crearColeccionPersistente, generarId } from '../services/coleccionPersistente.js'

/**
 * HU05 – Notificaciones al productor.
 * Cuando un consumidor envía una solicitud, se crea una notificación "en la plataforma"
 * para el productor dueño del producto. Se guarda en la caché (clave "notificaciones").
 */
const coleccion = crearColeccionPersistente('notificaciones')

/**
 * Crea una notificación para un productor.
 * @param {Object} datos
 * @param {string} datos.productorId Destinatario.
 * @param {string} datos.titulo Título corto.
 * @param {string} datos.mensaje Detalle (producto, cantidad y contacto del consumidor).
 * @param {string} [datos.solicitudId] Solicitud relacionada.
 * @returns {Object} Notificación creada.
 */
export function notificar({ productorId, titulo, mensaje, solicitudId = null }) {
  const notificacion = { id: generarId('not'), productorId, titulo, mensaje, solicitudId, leida: false, fecha: new Date().toISOString() }
  coleccion.items.unshift(notificacion)
  return notificacion
}

/**
 * Notificaciones de un productor (las más recientes primero) como valor computado.
 * @param {import('vue').Ref<string|null>|(() => string|null)} productorId Id del productor.
 * @returns {import('vue').ComputedRef<Object[]>}
 */
export function usarNotificaciones(productorId) {
  return computed(() => {
    const id = typeof productorId === 'function' ? productorId() : productorId.value
    return coleccion.items.filter((n) => n.productorId === id)
  })
}

/**
 * Marca como leídas todas las notificaciones de un productor.
 * @param {string} productorId Id del productor.
 */
export function marcarLeidas(productorId) {
  coleccion.items.forEach((n) => {
    if (n.productorId === productorId) n.leida = true
  })
}

/**
 * Reemplaza todas las notificaciones (lo usa la carga de datos de demostración).
 * @param {Object[]} lista Notificaciones.
 */
export function reemplazarNotificaciones(lista) {
  coleccion.items = lista
}
