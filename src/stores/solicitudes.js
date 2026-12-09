import { computed } from 'vue'
import { cache } from '../services/CacheService.js'
import { crearColeccionPersistente, generarId } from '../services/coleccionPersistente.js'
import { productoPorId, descontarInventario, estadoVisible } from './productos.js'
import { productorPorId } from './sesion.js'
import { notificar } from './notificaciones.js'
import { requerido, celularValido, limpiarErrores } from '../utils/validaciones.js'
import { cantidadConUnidad } from '../utils/formato.js'

/**
 * Solicitudes de compra.
 * HU04 – El consumidor envía una solicitud desde la publicación (queda "pendiente").
 * HU05 – El productor la recibe, la acepta o la rechaza y el estado se actualiza solo.
 */
const solicitudes = crearColeccionPersistente('solicitudes')

/**
 * Solicitudes hechas DESDE ESTE NAVEGADOR por el consumidor (no tiene cuenta).
 * Cada elemento guarda el último estado que el consumidor ya vio, para avisarle
 * cuando el productor responda.
 */
const misSolicitudes = crearColeccionPersistente('misSolicitudes')
/**
 * Calcula las unidades comprometidas en solicitudes pendientes.
 * Permite excluir una solicitud cuando se evalúa su aceptación.
 */
function unidadesPendientes(productoId, excluirId = null) {
  return solicitudes.items
    .filter((s) =>
      s.productoId === productoId &&
      s.estado === 'pendiente' &&
      s.id !== excluirId
    )
    .reduce((total, s) => total + Number(s.cantidad || 0), 0)
}

/**
 * Stock disponible para recibir nuevas solicitudes.
 */
export function stockDisponibleParaSolicitar(productoId) {
  const producto = productoPorId(productoId)

  if (!producto) return 0

  const cantidad = Number(producto.cantidad)

if (!Number.isFinite(cantidad) || cantidad < 0) {
  return 0
}

return Math.max(
  0,
  cantidad - unidadesPendientes(productoId)
)
}

/**
 * Stock disponible para aceptar una solicitud específica,
 * descontando las reservas de las otras solicitudes pendientes.
 */
/**
 * Stock disponible para aceptar una solicitud específica,
 * descontando las reservas de las otras solicitudes pendientes.
 */
export function stockDisponibleParaAceptar(solicitudId) {
  const solicitud = solicitudPorId(solicitudId)

  if (!solicitud || solicitud.estado !== 'pendiente') {
    return 0
  }

  const producto = productoPorId(solicitud.productoId)

  if (!producto) return 0

  const cantidad = Number(producto.cantidad)

  if (!Number.isFinite(cantidad) || cantidad < 0) {
    return 0
  }

  const reservadoPorOtros = unidadesPendientes(
    solicitud.productoId,
    solicitud.id
  )

  return Math.max(
    0,
    cantidad - reservadoPorOtros
  )
}

/** Estados posibles de una solicitud. */
export const ESTADOS_SOLICITUD = {
  pendiente: { etiqueta: 'Pendiente', clase: 'amarillo' },
  aceptada: { etiqueta: 'Aceptada', clase: 'verde' },
  rechazada: { etiqueta: 'Rechazada', clase: 'rojo' },
  cancelada: { etiqueta: 'Cancelada', clase: 'gris' }
}

/** Motivos de rechazo que puede elegir el productor. */
export const MOTIVOS_RECHAZO = ['No tengo suficiente cantidad', 'No hago envíos a esa zona', 'El producto ya no está en buen estado', 'No pude contactar al cliente', 'Otro motivo']

/**
 * Busca una solicitud por id.
 * @param {string} id Id de la solicitud.
 * @returns {Object|null}
 */
export function solicitudPorId(id) {
  return solicitudes.items.find((s) => s.id === id) ?? null
}

/**
 * Solicitudes recibidas por un productor: pendientes primero y luego las más recientes.
 * @param {string} productorId Id del productor.
 * @returns {Object[]}
 */
export function solicitudesDe(productorId) {
  const orden = { pendiente: 0, aceptada: 1, rechazada: 1, cancelada: 1 }
  return solicitudes.items
    .filter((s) => s.productorId === productorId)
    .sort((a, b) => orden[a.estado] - orden[b.estado] || b.creadaEn.localeCompare(a.creadaEn))
}

/**
 * Valida el formulario de compra (HU04). La cantidad no puede superar el inventario.
 * @param {Object} datos { nombre, celular, cantidad }
 * @param {Object} producto Producto solicitado.
 * @returns {Object<string,string>} Errores por campo.
 */
export function validarSolicitud(datos, producto) {
  const cantidad = Number(datos.cantidad)

  const disponible = stockDisponibleParaSolicitar(producto.id)

  let errorCantidad = ''

  if (!Number.isInteger(cantidad) || cantidad < 1) {
    errorCantidad = 'Elige al menos 1.'

  } else if (cantidad > disponible) {
    errorCantidad =
      `Solo quedan ${cantidadConUnidad(disponible, producto.unidad)} disponibles considerando las solicitudes pendientes.`
  }

  return limpiarErrores({
    nombre: requerido(datos.nombre, 'tu nombre'),
    celular: celularValido(datos.celular),
    cantidad: errorCantidad
  })
}


/**
 * Siguiente código legible de solicitud (AG-1001, AG-1002…), guardado en la caché.
 * @returns {string}
 */
function siguienteCodigo() {
  const consecutivo = cache.leer('consecutivoSolicitudes', 1000) + 1
  cache.escribir('consecutivoSolicitudes', consecutivo)
  return `AG-${consecutivo}`
}

/**
 * Crea una solicitud de compra y notifica al productor.
 * @param {string} productoId Producto solicitado.
 * @param {{nombre:string, celular:string, cantidad:number, nota?:string}} datos Datos del consumidor.
 * @returns {Object} Solicitud creada (estado "pendiente").
 */
export function crearSolicitud(productoId, datos) {
  const producto = productoPorId(productoId)
  if (!producto || estadoVisible(producto) === 'pausado') throw new Error('Este producto ya no está disponible.')
  if (estadoVisible(producto) === 'agotado') throw new Error('Este producto está agotado por ahora.')
  const errores = validarSolicitud(datos, producto)
  if (Object.keys(errores).length) {
    const error = new Error('Revisa los datos de la solicitud.')
    error.errores = errores
    throw error
  }

  const cantidad = Number(datos.cantidad)
  const solicitud = {
    id: generarId('sol'),
    codigo: siguienteCodigo(),
    productoId,
    productorId: producto.productorId,
    producto: { nombre: producto.nombre, unidad: producto.unidad, precio: producto.precio }, // copia: el precio queda fijo
    consumidor: { nombre: datos.nombre.trim(), celular: datos.celular.trim() },
    cantidad,
    total: cantidad * producto.precio,
    nota: (datos.nota ?? '').trim(),
    estado: 'pendiente',
    motivoRechazo: '',
    creadaEn: new Date().toISOString(),
    respondidaEn: null
  }
  solicitudes.items.push(solicitud)
  misSolicitudes.items.push({ id: solicitud.id, estadoVisto: 'pendiente' })
  cache.escribir('consumidor', solicitud.consumidor) // para no volver a escribir nombre y celular

  // HU05: la notificación incluye producto, cantidad y datos de contacto
  notificar({
    productorId: producto.productorId,
    solicitudId: solicitud.id,
    titulo: `Nueva solicitud: ${producto.nombre}`,
    mensaje: `${solicitud.consumidor.nombre} quiere ${cantidadConUnidad(cantidad, producto.unidad)}. Contacto: ${solicitud.consumidor.celular}.`
  })
  return solicitud
}

/**
 * Verifica que la solicitud exista, sea del productor y siga pendiente.
 * @param {string} id Id de la solicitud.
 * @param {string} productorId Productor que responde.
 * @returns {Object} Solicitud.
 */
function solicitudPendienteDe(id, productorId) {
  const solicitud = solicitudPorId(id)
  if (!solicitud || solicitud.productorId !== productorId) throw new Error('Esta solicitud no es tuya.')
  if (solicitud.estado !== 'pendiente') throw new Error('Esta solicitud ya fue respondida.')
  return solicitud
}

/**
 * El productor acepta la solicitud: se descuenta el inventario y el estado cambia a "aceptada".
 * @param {string} id Id de la solicitud.
 * @param {string} productorId Productor que responde.
 * @returns {Object} Solicitud actualizada.
 */
export function aceptarSolicitud(id, productorId) {
  const solicitud = solicitudPendienteDe(id, productorId)

  const disponible = stockDisponibleParaAceptar(id)

  if (solicitud.cantidad > disponible) {
    throw new Error(
      'No hay suficientes unidades disponibles para aceptar esta solicitud. Actualiza el inventario o rechaza la solicitud.'
    )
  }

  descontarInventario(
    solicitud.productoId,
    solicitud.cantidad
  )

  solicitud.estado = 'aceptada'
  solicitud.respondidaEn = new Date().toISOString()

  return solicitud
}
/**
 * El productor rechaza la solicitud indicando un motivo.
 * @param {string} id Id de la solicitud.
 * @param {string} productorId Productor que responde.
 * @param {string} motivo Motivo del rechazo.
 * @returns {Object} Solicitud actualizada.
 */
export function rechazarSolicitud(id, productorId, motivo) {
  const solicitud = solicitudPendienteDe(id, productorId)
  solicitud.estado = 'rechazada'
  solicitud.motivoRechazo = motivo
  solicitud.respondidaEn = new Date().toISOString()
  return solicitud
}

/**
 * El consumidor cancela una solicitud que sigue pendiente.
 * Libera las unidades reservadas y avisa al productor.
 * @param {string} id Id de la solicitud.
 * @returns {Object} Solicitud actualizada.
 */
export function cancelarSolicitud(id) {
  const registro = misSolicitudes.items.find((m) => m.id === id)
  const solicitud = solicitudPorId(id)
  if (!registro || !solicitud) throw new Error('Solo puedes cancelar solicitudes hechas desde este dispositivo.')
  if (solicitud.estado !== 'pendiente') throw new Error('Esta solicitud ya fue respondida.')

  solicitud.estado = 'cancelada'
  solicitud.respondidaEn = new Date().toISOString()
  registro.estadoVisto = 'cancelada'

  notificar({
    productorId: solicitud.productorId,
    solicitudId: solicitud.id,
    titulo: `Solicitud cancelada: ${solicitud.producto.nombre}`,
    mensaje: `${solicitud.consumidor.nombre} canceló su solicitud ${solicitud.codigo} de ${cantidadConUnidad(solicitud.cantidad, solicitud.producto.unidad)}.`
  })
  return solicitud
}

/** Solicitudes del consumidor de este navegador, las más recientes primero. */
export const solicitudesDelConsumidor = computed(() =>
  misSolicitudes.items
    .map((m) => solicitudPorId(m.id))
    .filter(Boolean)
    .sort((a, b) => b.creadaEn.localeCompare(a.creadaEn))
)

/** Cantidad de solicitudes del consumidor con una respuesta que todavía no ha visto. */
export const respuestasSinVer = computed(
  () => misSolicitudes.items.filter((m) => solicitudPorId(m.id) && solicitudPorId(m.id).estado !== m.estadoVisto).length
)

/**
 * Indica si el consumidor aún no ha visto la respuesta de una solicitud.
 * @param {string} id Id de la solicitud.
 * @returns {boolean}
 */
export function esRespuestaNueva(id) {
  const registro = misSolicitudes.items.find((m) => m.id === id)
  return Boolean(registro && solicitudPorId(id)?.estado !== registro.estadoVisto)
}

/** Marca como vistas todas las respuestas del consumidor. */
export function marcarRespuestasVistas() {
  misSolicitudes.items.forEach((m) => {
    const solicitud = solicitudPorId(m.id)
    if (solicitud) m.estadoVisto = solicitud.estado
  })
}

/**
 * Datos del consumidor usados la última vez (para precargar el formulario).
 * @returns {{nombre:string, celular:string}}
 */
export function ultimoConsumidor() {
  return cache.leer('consumidor', { nombre: '', celular: '' })
}

/**
 * Datos del productor para mostrar al consumidor una vez aceptada la solicitud.
 * @param {Object} solicitud Solicitud.
 * @returns {Object|null}
 */
export function productorDeSolicitud(solicitud) {
  return productorPorId(solicitud.productorId)
}

/**
 * Reemplaza todas las solicitudes (carga de datos de demostración).
 * @param {Object[]} lista Solicitudes.
 */
export function reemplazarSolicitudes(lista) {
  solicitudes.items = lista
  misSolicitudes.items = []
}
