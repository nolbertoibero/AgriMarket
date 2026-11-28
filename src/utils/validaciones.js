/**
 * Reglas de validación de formularios. Cada función devuelve un mensaje de error
 * específico (HU01: "el sistema muestra un mensaje de error específico") o una
 * cadena vacía si el valor es correcto.
 */

/**
 * Campo obligatorio.
 * @param {*} valor Valor del campo.
 * @param {string} nombre Nombre del campo para el mensaje.
 * @returns {string}
 */
export function requerido(valor, nombre) {
  return String(valor ?? '').trim() ? '' : `Escribe ${nombre}.`
}

/**
 * Correo electrónico con formato válido.
 * @param {string} correo Correo.
 * @returns {string}
 */
export function correoValido(correo) {
  if (!String(correo ?? '').trim()) return 'Escribe tu correo electrónico.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim()) ? '' : 'El correo debe tener un formato como nombre@correo.com.'
}

/**
 * Contraseña de mínimo 6 caracteres con al menos un número.
 * @param {string} contrasena Contraseña.
 * @returns {string}
 */
export function contrasenaValida(contrasena) {
  if (!contrasena) return 'Crea una contraseña.'
  if (contrasena.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
  return /\d/.test(contrasena) ? '' : 'Incluye al menos un número en la contraseña.'
}

/**
 * Celular colombiano de 10 dígitos que empieza por 3 (se aceptan espacios y +57).
 * @param {string} celular Número.
 * @returns {string}
 */
export function celularValido(celular) {
  let digitos = String(celular ?? '').replace(/\D/g, '')
  if (!digitos) return 'Escribe un número de celular (WhatsApp).'
  if (digitos.length === 12 && digitos.startsWith('57')) digitos = digitos.slice(2)
  return /^3\d{9}$/.test(digitos) ? '' : 'El celular debe tener 10 dígitos y empezar por 3, por ejemplo 310 885 4796.'
}

/**
 * Número entero positivo (para cantidades y precios).
 * @param {*} valor Valor.
 * @param {string} nombre Nombre del campo.
 * @param {number} [minimo] Valor mínimo permitido.
 * @returns {string}
 */
export function enteroPositivo(valor, nombre, minimo = 1) {
  if (valor === '' || valor === null || valor === undefined) return `Escribe ${nombre}.`
  const n = Number(valor)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return `${nombre[0].toUpperCase()}${nombre.slice(1)} debe ser un número entero.`
  return n >= minimo ? '' : `${nombre[0].toUpperCase()}${nombre.slice(1)} debe ser mayor o igual a ${minimo}.`
}

/**
 * Elimina del objeto de errores los campos sin mensaje.
 * @param {Object<string,string>} errores Mapa campo → mensaje.
 * @returns {Object<string,string>} Solo los campos con error.
 */
export function limpiarErrores(errores) {
  return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje))
}
