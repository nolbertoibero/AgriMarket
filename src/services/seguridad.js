/**
 * Utilidades de seguridad básicas para un proyecto sin servidor.
 *
 * Las contraseñas NO se guardan en texto plano en la caché: se guarda un hash.
 * Se usa FNV-1a (dos pasadas con "sal"), suficiente para un prototipo académico.
 * En un sistema real el hash se calcularía en el servidor con bcrypt o argon2.
 */

/**
 * Calcula el hash de una contraseña.
 * @param {string} texto Contraseña escrita por el usuario.
 * @returns {string} Hash hexadecimal de 16 caracteres.
 */
export function hashContrasena(texto) {
  /**
   * Una pasada del algoritmo FNV-1a de 32 bits.
   * @param {string} entrada Texto.
   * @param {number} semilla Valor inicial.
   * @returns {string} Hash hexadecimal de 8 caracteres.
   */
  const pasada = (entrada, semilla) => {
    let hash = semilla
    for (let i = 0; i < entrada.length; i++) {
      hash ^= entrada.charCodeAt(i)
      hash = Math.imul(hash, 0x01000193)
    }
    return (hash >>> 0).toString(16).padStart(8, '0')
  }
  const conSal = `agrimarket::${texto}`
  return pasada(conSal, 0x811c9dc5) + pasada([...conSal].reverse().join(''), 0x1b873593)
}
