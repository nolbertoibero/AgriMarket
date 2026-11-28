import { computed } from 'vue'
import { crearColeccionPersistente, generarId } from '../services/coleccionPersistente.js'
import { requerido, enteroPositivo, limpiarErrores } from '../utils/validaciones.js'

/**
 * Productos publicados por los productores.
 * HU02 – Publicación de productos (crear, editar, eliminar, pausar).
 */
const productos = crearColeccionPersistente('productos')

/** Estados que puede tener una publicación. */
export const ESTADOS_PRODUCTO = {
  publicado: { etiqueta: 'Publicado', clase: 'verde' },
  pausado: { etiqueta: 'Pausado', clase: 'gris' },
  agotado: { etiqueta: 'Agotado', clase: 'gris' }
}

/**
 * Estado que se muestra al público. Hallazgos H3/H4: si la cantidad llega a 0,
 * el producto pasa automáticamente a "Agotado" aunque esté publicado.
 * @param {Object} producto Producto.
 * @returns {('publicado'|'pausado'|'agotado')}
 */
export function estadoVisible(producto) {
  if (producto.estado === 'pausado') return 'pausado'
  return Number(producto.cantidad) > 0 ? 'publicado' : 'agotado'
}

/** Productos visibles en el catálogo: publicados (con o sin stock), más recientes primero. */
export const productosDelCatalogo = computed(() =>
  productos.items.filter((p) => p.estado === 'publicado').sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
)

/**
 * Busca un producto por id.
 * @param {string} id Id del producto.
 * @returns {Object|null}
 */
export function productoPorId(id) {
  return productos.items.find((p) => p.id === id) ?? null
}

/**
 * Productos de un productor (para su panel).
 * @param {string} productorId Id del productor.
 * @returns {Object[]}
 */
export function productosDe(productorId) {
  return productos.items.filter((p) => p.productorId === productorId).sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
}

/**
 * Valida un formulario de producto. HU02: no se puede publicar sin precio o sin cantidad.
 * @param {Object} datos Datos del formulario.
 * @returns {Object<string,string>} Errores por campo.
 */
export function validarProducto(datos) {
  return limpiarErrores({
    nombre: requerido(datos.nombre, 'el nombre del producto'),
    categoria: datos.categoria ? '' : 'Elige una categoría.',
    unidad: datos.unidad ? '' : 'Elige cómo vendes el producto (libra, kilo, bulto…).',
    precio: enteroPositivo(datos.precio, 'el precio', 50),
    cantidad: enteroPositivo(datos.cantidad, 'la cantidad disponible', 1)
  })
}

/**
 * Convierte los datos del formulario en un objeto limpio.
 * @param {Object} datos Datos del formulario.
 * @returns {Object}
 */
function normalizarDatos(datos) {
  return {
    nombre: datos.nombre.trim(),
    descripcion: (datos.descripcion ?? '').trim(),
    categoria: datos.categoria,
    unidad: datos.unidad,
    precio: Number(datos.precio),
    cantidad: Number(datos.cantidad),
    foto: datos.foto ?? null
  }
}

/**
 * Lanza un error con los mensajes por campo si el producto no es válido.
 * @param {Object} datos Datos del formulario.
 */
function asegurarValido(datos) {
  const errores = validarProducto(datos)
  if (Object.keys(errores).length) {
    const error = new Error('Completa los datos obligatorios del producto.')
    error.errores = errores
    throw error
  }
}

/**
 * Crea una publicación. HU02: "se muestra en el catálogo justo después de guardar".
 * @param {string} productorId Dueño del producto.
 * @param {Object} datos Datos del formulario.
 * @returns {Object} Producto creado.
 */
export function crearProducto(productorId, datos) {
  asegurarValido(datos)
  const ahora = new Date().toISOString()
  const producto = { id: generarId('prod'), productorId, ...normalizarDatos(datos), estado: 'publicado', creadoEn: ahora, actualizadoEn: ahora }
  productos.items.push(producto)
  return producto
}

/**
 * Edita una publicación del productor.
 * @param {string} id Id del producto.
 * @param {string} productorId Productor que edita (debe ser el dueño).
 * @param {Object} datos Nuevos datos.
 * @returns {Object} Producto actualizado.
 */
export function actualizarProducto(id, productorId, datos) {
  const producto = productoPorId(id)
  if (!producto || producto.productorId !== productorId) throw new Error('No puedes editar este producto.')
  asegurarValido(datos)
  Object.assign(producto, normalizarDatos(datos), { actualizadoEn: new Date().toISOString() })
  return producto
}

/**
 * Elimina una publicación del productor.
 * @param {string} id Id del producto.
 * @param {string} productorId Productor dueño.
 */
export function eliminarProducto(id, productorId) {
  const i = productos.items.findIndex((p) => p.id === id && p.productorId === productorId)
  if (i < 0) throw new Error('No puedes eliminar este producto.')
  productos.items.splice(i, 1)
}

/**
 * Pausa o vuelve a publicar un producto (lo oculta del catálogo sin borrarlo).
 * @param {string} id Id del producto.
 * @param {string} productorId Productor dueño.
 * @param {('publicado'|'pausado')} estado Nuevo estado.
 */
export function cambiarEstadoProducto(id, productorId, estado) {
  const producto = productoPorId(id)
  if (!producto || producto.productorId !== productorId) throw new Error('No puedes modificar este producto.')
  producto.estado = estado
  producto.actualizadoEn = new Date().toISOString()
}

/**
 * Descuenta unidades del inventario al aceptar una venta.
 * @param {string} id Id del producto.
 * @param {number} cantidad Unidades vendidas.
 * @throws {Error} Si no hay suficiente cantidad.
 */
export function descontarInventario(id, cantidad) {
  const producto = productoPorId(id)
  if (!producto) throw new Error('El producto ya no existe.')
  if (producto.cantidad < cantidad) {
    throw new Error(`Solo quedan ${producto.cantidad} disponibles. Actualiza el inventario o rechaza la solicitud.`)
  }
  producto.cantidad -= cantidad
  producto.actualizadoEn = new Date().toISOString()
}

/**
 * Reemplaza todos los productos (carga de datos de demostración).
 * @param {Object[]} lista Productos.
 */
export function reemplazarProductos(lista) {
  productos.items = lista
}
