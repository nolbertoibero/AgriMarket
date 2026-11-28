import { reactive } from 'vue'

/**
 * Avisos emergentes ("toasts") que confirman acciones o informan errores.
 * El componente AvisosEmergentes.vue dibuja esta lista.
 */
export const avisos = reactive({ lista: [] })
let contador = 0

/**
 * Muestra un aviso que se cierra solo.
 * @param {('exito'|'error'|'info')} tipo Tipo de aviso (define color e ícono).
 * @param {string} mensaje Texto del aviso.
 * @param {number} [duracion] Milisegundos visibles.
 */
export function avisar(tipo, mensaje, duracion = 4000) {
  const id = ++contador
  avisos.lista.push({ id, tipo, mensaje })
  setTimeout(() => cerrarAviso(id), duracion)
}

/**
 * Cierra un aviso antes de tiempo.
 * @param {number} id Id del aviso.
 */
export function cerrarAviso(id) {
  const i = avisos.lista.findIndex((a) => a.id === id)
  if (i >= 0) avisos.lista.splice(i, 1)
}

// Si la caché del navegador se llena (por ejemplo, por muchas fotos), se avisa al usuario.
window.addEventListener('agrimarket:cache-llena', () =>
  avisar('error', 'La memoria del navegador está llena. Elimina fotos o productos que no uses.', 7000)
)
