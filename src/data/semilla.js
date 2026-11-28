import { cache } from '../services/CacheService.js'
import { hashContrasena } from '../services/seguridad.js'
import { reemplazarProductores, cerrarSesion } from '../stores/sesion.js'
import { reemplazarProductos } from '../stores/productos.js'
import { reemplazarSolicitudes } from '../stores/solicitudes.js'
import { reemplazarNotificaciones } from '../stores/notificaciones.js'

/**
 * DATOS DE DEMOSTRACIÓN.
 * Se cargan en la caché la primera vez que se abre la aplicación (equivalen a los
 * "inserts" iniciales de una base de datos). Se basan en el prototipo de Figma:
 * Finca La Esperanza (Boyacá) con papa criolla, tomate campesino y frijol rojo agotado.
 */

/** Si se cambia este número, los datos de demostración se vuelven a cargar. */
const VERSION_DATOS = 1

/**
 * Fecha ISO de hace cierta cantidad de horas (para que los datos parezcan recientes).
 * @param {number} horas Horas hacia atrás.
 * @returns {string}
 */
function haceHoras(horas) {
  return new Date(Date.now() - horas * 3600000).toISOString()
}

/**
 * Construye los productores de demostración. Todos usan la contraseña "demo123".
 * @returns {Object[]}
 */
function crearProductores() {
  const base = [
    ['prd-esperanza', 'Juan Pérez', 'productor@demo.com', 'Finca La Esperanza', 'Boyacá', 'Ventaquemada', 'Frutas y hortalizas', '3108854796'],
    ['prd-mirador', 'Rosa Cárdenas', 'rosa@demo.com', 'Huerta El Mirador', 'Cundinamarca', 'Fusagasugá', 'Frutas y hortalizas', '3124567788'],
    ['prd-sanjose', 'Hernán Gil', 'hernan@demo.com', 'Granja San José', 'Antioquia', 'Rionegro', 'Producción mixta', '3157782233'],
    ['prd-naranjos', 'Marleny Ortiz', 'marleny@demo.com', 'Hacienda Los Naranjos', 'Santander', 'Lebrija', 'Frutas y hortalizas', '3176651020'],
    ['prd-cafetal', 'Asociación Cafetal del Sur', 'cafetal@demo.com', 'Cafetal del Sur', 'Huila', 'Pitalito', 'Café y cacao', '3209981122'],
    ['prd-lecheria', 'Pedro Rincón', 'pedro@demo.com', 'Lechería Santa Inés', 'Boyacá', 'Tibasosa', 'Lácteos y huevos', '3134402211']
  ]
  return base.map(([id, nombre, correo, finca, departamento, municipio, tipoProduccion, celular], i) => ({
    id, nombre, correo, finca, departamento, municipio, tipoProduccion, celular,
    contrasenaHash: hashContrasena('demo123'),
    creadoEn: haceHoras(24 * (90 - i * 7))
  }))
}

/**
 * Construye los productos de demostración.
 * @returns {Object[]}
 */
function crearProductos() {
  const base = [
    // id, productor, nombre, descripción, categoría, unidad, precio, cantidad, horas
    ['prod-papa', 'prd-esperanza', 'Papa criolla', 'Papa criolla fresca, cosechada esta semana y seleccionada a mano.', 'tuberculos', 'libra', 4800, 35, 30],
    ['prod-tomate', 'prd-esperanza', 'Tomate campesino', 'Tomate chonto maduro en mata, ideal para guisos y ensaladas.', 'hortalizas', 'kilo', 6200, 22, 28],
    ['prod-frijol', 'prd-esperanza', 'Frijol rojo', 'Frijol cargamanto rojo seco, de cosecha anterior.', 'granos', 'libra', 8900, 0, 26],
    ['prod-fresas', 'prd-esperanza', 'Fresas', 'Fresas dulces cultivadas sin químicos, en canastilla de 2 libras.', 'frutas', 'canastilla', 9500, 18, 20],
    ['prod-mora', 'prd-mirador', 'Mora de Castilla', 'Mora para jugos y postres, recogida en la madrugada.', 'frutas', 'libra', 5200, 40, 18],
    ['prod-lechuga', 'prd-mirador', 'Lechuga crespa', 'Lechuga hidropónica, crocante y lavada.', 'hortalizas', 'unidad', 2500, 60, 16],
    ['prod-cilantro', 'prd-mirador', 'Cilantro', 'Atado de cilantro fresco y aromático.', 'hortalizas', 'atado', 1500, 45, 15],
    ['prod-aguacate', 'prd-sanjose', 'Aguacate Hass', 'Aguacate Hass de exportación, listo para comer en 2 o 3 días.', 'frutas', 'kilo', 9800, 50, 14],
    ['prod-platano', 'prd-sanjose', 'Plátano hartón', 'Plátano verde de buen tamaño, ideal para patacones.', 'frutas', 'unidad', 900, 120, 12],
    ['prod-huevos-sj', 'prd-sanjose', 'Huevos campesinos', 'Huevos de gallinas libres, tamaño AA.', 'lacteos-huevos', 'docena', 9000, 25, 11],
    ['prod-naranja', 'prd-naranjos', 'Naranja valencia', 'Naranja jugosa para exprimir, bulto de 50 kilos.', 'frutas', 'bulto', 95000, 8, 10],
    ['prod-mandarina', 'prd-naranjos', 'Mandarina arrayana', 'Mandarina dulce y fácil de pelar.', 'frutas', 'kilo', 4200, 70, 9],
    ['prod-cafe', 'prd-cafetal', 'Café especial tostado', 'Café de altura tostado medio, notas a panela y cítricos. Bolsa de 500 g.', 'cafe-cacao', 'unidad', 28000, 30, 8],
    ['prod-cacao', 'prd-cafetal', 'Cacao en grano', 'Cacao fermentado y seco al sol, para chocolate de mesa.', 'cafe-cacao', 'kilo', 18000, 15, 7],
    ['prod-queso', 'prd-lecheria', 'Queso campesino', 'Queso fresco hecho con leche del día, bloque de una libra.', 'lacteos-huevos', 'libra', 12000, 20, 6],
    ['prod-cuajada', 'prd-lecheria', 'Cuajada', 'Cuajada fresca, perfecta con melao o arequipe.', 'lacteos-huevos', 'libra', 9000, 0, 5],
    ['prod-arveja', 'prd-esperanza', 'Arveja verde', 'Arveja desgranada, lista para cocinar.', 'granos', 'libra', 5600, 14, 3]
  ]
  return base.map(([id, productorId, nombre, descripcion, categoria, unidad, precio, cantidad, horas]) => ({
    id, productorId, nombre, descripcion, categoria, unidad, precio, cantidad,
    foto: null,
    estado: 'publicado',
    creadoEn: haceHoras(horas),
    actualizadoEn: haceHoras(horas)
  }))
}

/**
 * Solicitudes de ejemplo para el productor de demostración (como en el prototipo:
 * Luisa, Susana y Carlos).
 * @returns {Object[]}
 */
function crearSolicitudes() {
  const base = [
    // código, producto, nombre, unidad, precio, cliente, celular, cantidad, estado, horas
    ['AG-1001', 'prod-fresas', 'Fresas', 'canastilla', 9500, 'Luisa Fernanda', '3005550189', 6, 'aceptada', 20],
    ['AG-1002', 'prod-papa', 'Papa criolla', 'libra', 4800, 'Susana Rojas', '3112655992', 10, 'pendiente', 3],
    ['AG-1003', 'prod-tomate', 'Tomate campesino', 'kilo', 6200, 'Carlos Medina', '3201256430', 5, 'pendiente', 1],
    ['AG-1004', 'prod-arveja', 'Arveja verde', 'libra', 5600, 'Andrea Gómez', '3159871234', 4, 'rechazada', 30]
  ]
  return base.map(([codigo, productoId, nombre, unidad, precio, cliente, celular, cantidad, estado, horas]) => ({
    id: `sol-${codigo.toLowerCase()}`,
    codigo,
    productoId,
    productorId: 'prd-esperanza',
    producto: { nombre, unidad, precio },
    consumidor: { nombre: cliente, celular },
    cantidad,
    total: cantidad * precio,
    nota: '',
    estado,
    motivoRechazo: estado === 'rechazada' ? 'No hago envíos a esa zona' : '',
    creadaEn: haceHoras(horas),
    respondidaEn: estado === 'pendiente' ? null : haceHoras(horas - 1)
  }))
}

/**
 * Notificaciones de las dos solicitudes pendientes.
 * @param {Object[]} solicitudes Solicitudes creadas.
 * @returns {Object[]}
 */
function crearNotificaciones(solicitudes) {
  return solicitudes
    .filter((s) => s.estado === 'pendiente')
    .map((s) => ({
      id: `not-${s.id}`,
      productorId: s.productorId,
      solicitudId: s.id,
      titulo: `Nueva solicitud: ${s.producto.nombre}`,
      mensaje: `${s.consumidor.nombre} quiere ${s.cantidad} ${s.producto.unidad}${s.cantidad === 1 ? '' : 's'}. Contacto: ${s.consumidor.celular}.`,
      leida: false,
      fecha: s.creadaEn
    }))
}

/**
 * Carga los datos de demostración si aún no existen.
 * @param {boolean} [forzar] true para borrar todo y volver a cargarlos (botón "Restablecer datos").
 */
export function cargarDatosDemostracion(forzar = false) {
  if (!forzar && cache.leer('versionDatos') === VERSION_DATOS) return
  // No se usa cache.vaciar(): las colecciones reactivas se reemplazan y se guardan solas.
  cerrarSesion()
  cache.borrar('consumidor')
  const solicitudes = crearSolicitudes()
  reemplazarProductores(crearProductores())
  reemplazarProductos(crearProductos())
  reemplazarSolicitudes(solicitudes)
  reemplazarNotificaciones(crearNotificaciones(solicitudes))
  cache.escribir('consecutivoSolicitudes', 1004)
  cache.escribir('versionDatos', VERSION_DATOS)
}
