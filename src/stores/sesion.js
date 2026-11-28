import { computed, ref } from 'vue'
import { cache } from '../services/CacheService.js'
import { crearColeccionPersistente, generarId } from '../services/coleccionPersistente.js'
import { hashContrasena } from '../services/seguridad.js'
import { requerido, correoValido, contrasenaValida, celularValido, limpiarErrores } from '../utils/validaciones.js'

/**
 * Productores registrados y sesión activa.
 * HU01 – Registro de productor. El consumidor no necesita cuenta (compra con nombre y celular).
 */
const productores = crearColeccionPersistente('productores')
const idSesion = ref(cache.leer('sesion')?.productorId ?? null)

// Mantiene la sesión sincronizada entre pestañas (cerrar sesión en una la cierra en todas)
window.addEventListener('storage', (e) => {
  if (e.key === cache.claveReal('sesion')) idSesion.value = e.newValue ? JSON.parse(e.newValue).productorId : null
})

/** Productor con sesión iniciada (o null). */
export const productorActual = computed(() => productores.items.find((p) => p.id === idSesion.value) ?? null)

/** true si hay un productor con sesión iniciada. */
export const haySesion = computed(() => Boolean(productorActual.value))

/**
 * Busca un productor por id.
 * @param {string} id Id del productor.
 * @returns {Object|null}
 */
export function productorPorId(id) {
  return productores.items.find((p) => p.id === id) ?? null
}

/**
 * Lista de todos los productores (para filtros y datos de trazabilidad).
 * @returns {Object[]}
 */
export function listarProductores() {
  return productores.items
}

/**
 * Guarda la sesión del productor en la caché.
 * @param {string} productorId Id del productor.
 */
function abrirSesion(productorId) {
  idSesion.value = productorId
  cache.escribir('sesion', { productorId, inicio: new Date().toISOString() })
}

/**
 * Valida los datos del paso 1 del registro (cuenta).
 * @param {{nombre:string, correo:string, contrasena:string}} datos Datos del formulario.
 * @returns {Object<string,string>} Errores por campo (vacío si todo está bien).
 */
export function validarPasoCuenta(datos) {
  const errores = {
    nombre: requerido(datos.nombre, 'tu nombre'),
    correo: correoValido(datos.correo),
    contrasena: contrasenaValida(datos.contrasena)
  }
  // HU01: "El sistema valida que el correo no se registre" dos veces
  if (!errores.correo && productores.items.some((p) => p.correo === datos.correo.trim().toLowerCase())) {
    errores.correo = 'Este correo ya tiene una cuenta. Ingresa o usa otro correo.'
  }
  return limpiarErrores(errores)
}

/**
 * Valida los datos del paso 2 del registro (finca y ubicación).
 * @param {{finca:string, departamento:string, municipio:string, tipoProduccion:string, celular:string}} datos Datos.
 * @returns {Object<string,string>} Errores por campo.
 */
export function validarPasoFinca(datos) {
  return limpiarErrores({
    finca: requerido(datos.finca, 'el nombre de tu finca o negocio'),
    departamento: datos.departamento ? '' : 'Elige el departamento donde está tu finca.',
    municipio: requerido(datos.municipio, 'el municipio o vereda'),
    tipoProduccion: datos.tipoProduccion ? '' : 'Elige el tipo de producción.',
    celular: celularValido(datos.celular)
  })
}

/**
 * Registra un productor nuevo y le abre la sesión (HU01: "es redirigido a su panel").
 * @param {Object} datos Datos de los dos pasos del registro.
 * @returns {Object} Productor creado.
 * @throws {Error} Con la propiedad "errores" si algún dato no es válido.
 */
export function registrarProductor(datos) {
  const errores = { ...validarPasoCuenta(datos), ...validarPasoFinca(datos) }
  if (Object.keys(errores).length) {
    const error = new Error('Revisa los campos marcados.')
    error.errores = errores
    throw error
  }
  const productor = {
    id: generarId('prd'),
    nombre: datos.nombre.trim(),
    correo: datos.correo.trim().toLowerCase(),
    contrasenaHash: hashContrasena(datos.contrasena),
    finca: datos.finca.trim(),
    departamento: datos.departamento,
    municipio: datos.municipio.trim(),
    tipoProduccion: datos.tipoProduccion,
    celular: datos.celular.trim(),
    creadoEn: new Date().toISOString()
  }
  productores.items.push(productor)
  abrirSesion(productor.id)
  return productor
}

/**
 * Inicia sesión con correo y contraseña.
 * @param {string} correo Correo.
 * @param {string} contrasena Contraseña.
 * @returns {Object} Productor autenticado.
 * @throws {Error} Si los datos son incorrectos.
 */
export function iniciarSesion(correo, contrasena) {
  if (!String(correo).trim() || !contrasena) throw new Error('Escribe tu correo y tu contraseña.')
  const productor = productores.items.find((p) => p.correo === String(correo).trim().toLowerCase())
  if (!productor || productor.contrasenaHash !== hashContrasena(contrasena)) {
    throw new Error('El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo.')
  }
  abrirSesion(productor.id)
  return productor
}

/** Cierra la sesión del productor. */
export function cerrarSesion() {
  idSesion.value = null
  cache.borrar('sesion')
}

/**
 * Reemplaza la lista de productores (carga de datos de demostración).
 * @param {Object[]} lista Productores.
 */
export function reemplazarProductores(lista) {
  productores.items = lista
}
