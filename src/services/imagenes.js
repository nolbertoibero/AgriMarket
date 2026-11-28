/**
 * Procesamiento de fotos de productos en el navegador.
 *
 * Como no hay servidor de archivos, la foto se guarda dentro de la caché como
 * "data URL". Para no llenar el localStorage (≈5 MB) y ahorrar datos móviles
 * — requisito del documento para productores con poca conectividad — la foto se
 * reduce a máximo 800 px y se comprime en JPEG antes de guardarla.
 */

/** Tamaño máximo de archivo que se acepta antes de comprimir (10 MB). */
export const TAMANO_MAXIMO_ORIGINAL = 10 * 1024 * 1024

/**
 * Lee un archivo como data URL.
 * @param {File} archivo Archivo elegido por el usuario.
 * @returns {Promise<string>}
 */
function leerComoDataURL(archivo) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader()
    lector.onload = () => resolver(lector.result)
    lector.onerror = () => rechazar(new Error('No se pudo leer la foto.'))
    lector.readAsDataURL(archivo)
  })
}

/**
 * Carga un data URL en un elemento <img> para poder dibujarlo.
 * @param {string} url Data URL.
 * @returns {Promise<HTMLImageElement>}
 */
function cargarImagen(url) {
  return new Promise((resolver, rechazar) => {
    const imagen = new Image()
    imagen.onload = () => resolver(imagen)
    imagen.onerror = () => rechazar(new Error('El archivo no es una imagen válida.'))
    imagen.src = url
  })
}

/**
 * Reduce y comprime una foto para guardarla en la caché.
 * @param {File} archivo Foto tomada con la cámara o elegida de la galería.
 * @param {number} [ladoMaximo] Lado más largo en píxeles.
 * @param {number} [calidad] Calidad JPEG entre 0 y 1.
 * @returns {Promise<{url:string, kb:number}>} Foto comprimida y su peso aproximado.
 */
export async function comprimirFoto(archivo, ladoMaximo = 800, calidad = 0.72) {
  if (!archivo.type.startsWith('image/')) throw new Error('Elige un archivo de imagen (JPG, PNG o WEBP).')
  if (archivo.size > TAMANO_MAXIMO_ORIGINAL) throw new Error('La foto pesa más de 10 MB. Elige una más liviana.')

  const imagen = await cargarImagen(await leerComoDataURL(archivo))
  const escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(imagen.width * escala)
  lienzo.height = Math.round(imagen.height * escala)
  const contexto = lienzo.getContext('2d')
  contexto.fillStyle = '#ffffff' // fondo blanco para PNG con transparencia
  contexto.fillRect(0, 0, lienzo.width, lienzo.height)
  contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)

  const url = lienzo.toDataURL('image/jpeg', calidad)
  return { url, kb: Math.round((url.length * 3) / 4 / 1024) }
}
