/**
 * Funciones para mostrar datos de forma legible (dinero, fechas, textos).
 */

const formatoPesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

/**
 * Formatea un valor en pesos colombianos: 4800 → "$ 4.800".
 * @param {number} valor Valor numérico.
 * @returns {string}
 */
export function pesos(valor) {
  return formatoPesos.format(Number(valor) || 0).replace(/\u00a0/g, ' ')
}

/**
 * Formatea un número con separador de miles: 1250 → "1.250".
 * @param {number} valor Número.
 * @returns {string}
 */
export function numero(valor) {
  return Number(valor || 0).toLocaleString('es-CO')
}

/**
 * Pone en plural una unidad de venta según la cantidad: (3, "libra") → "3 libras".
 * @param {number} cantidad Cantidad.
 * @param {string} unidad Unidad en singular.
 * @returns {string}
 */
export function cantidadConUnidad(cantidad, unidad) {
  if (Number(cantidad) === 1) return `1 ${unidad}`
  const plural = /[aeiou]$/i.test(unidad) ? `${unidad}s` : `${unidad}es`
  return `${numero(cantidad)} ${plural}`
}

/**
 * Tiempo relativo en español: "hace 5 min", "hace 2 h", "ayer", "12 nov".
 * @param {string} fechaISO Fecha-hora en formato ISO.
 * @returns {string}
 */
export function haceCuanto(fechaISO) {
  const segundos = Math.round((Date.now() - new Date(fechaISO).getTime()) / 1000)
  if (segundos < 60) return 'hace un momento'
  const minutos = Math.round(segundos / 60)
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `hace ${horas} h`
  const dias = Math.round(horas / 24)
  if (dias === 1) return 'ayer'
  if (dias < 7) return `hace ${dias} días`
  return new Date(fechaISO).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
}

/**
 * Fecha y hora completas: "15 nov 2026, 9:40 a. m.".
 * @param {string} fechaISO Fecha-hora ISO.
 * @returns {string}
 */
export function fechaHora(fechaISO) {
  return new Date(fechaISO).toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

/**
 * Dos primeras letras del nombre de un producto para su imagen de respaldo: "Papa criolla" → "PA".
 * @param {string} nombre Nombre del producto.
 * @returns {string} "?" si el nombre está vacío.
 */
export function iniciales(nombre) {
  return String(nombre ?? '').trim().slice(0, 2).toUpperCase() || '?'
}

/**
 * Quita tildes y pasa a minúsculas para buscar sin importar acentos.
 * @param {string} texto Texto original.
 * @returns {string}
 */
export function normalizar(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/**
 * Enlace de WhatsApp para un número colombiano (agrega el indicativo 57 si falta).
 * @param {string} celular Número escrito por el usuario.
 * @param {string} [mensaje] Mensaje inicial.
 * @returns {string} URL de wa.me
 */
export function enlaceWhatsApp(celular, mensaje = '') {
  let digitos = String(celular ?? '').replace(/\D/g, '')
  if (digitos.length === 10) digitos = `57${digitos}`
  return `https://wa.me/${digitos}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`
}
