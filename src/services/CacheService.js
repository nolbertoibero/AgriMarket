/**
 * Servicio de CACHÉ de AgriMarket.
 *
 * El proyecto no tiene base de datos: toda la información (productores, productos,
 * solicitudes, notificaciones y sesión) se guarda como texto JSON en el
 * localStorage del navegador. Este servicio centraliza esa lectura/escritura
 * para que ningún componente toque localStorage directamente.
 */
export default class CacheService {
  /**
   * @param {string} prefijo Prefijo de todas las claves (evita choques con otras apps).
   */
  constructor(prefijo = 'agrimarket:') {
    this.prefijo = prefijo
    this.almacen = CacheService.detectarAlmacen()
  }

  /**
   * Devuelve localStorage si está disponible. Si el navegador lo bloquea
   * (modo privado estricto), usa un objeto en memoria con la misma interfaz.
   * @returns {Storage|{getItem:Function,setItem:Function,removeItem:Function,key:Function,length:number}}
   */
  static detectarAlmacen() {
    try {
      const prueba = '__agrimarket__'
      window.localStorage.setItem(prueba, '1')
      window.localStorage.removeItem(prueba)
      return window.localStorage
    } catch {
      console.warn('localStorage no disponible: los datos se guardarán solo mientras la pestaña esté abierta.')
      const datos = new Map()
      return {
        getItem: (c) => (datos.has(c) ? datos.get(c) : null),
        setItem: (c, v) => datos.set(c, String(v)),
        removeItem: (c) => datos.delete(c),
        key: (i) => [...datos.keys()][i] ?? null,
        /** Cantidad de claves guardadas (igual que localStorage.length). */
        get length() {
          return datos.size
        }
      }
    }
  }

  /**
   * Agrega el prefijo a una clave lógica.
   * @param {string} clave Clave lógica (ej.: "productos").
   * @returns {string} Clave real (ej.: "agrimarket:productos").
   */
  claveReal(clave) {
    return this.prefijo + clave
  }

  /**
   * Lee y convierte un valor JSON de la caché.
   * @param {string} clave Clave lógica.
   * @param {*} porDefecto Valor que se devuelve si no existe o está dañado.
   * @returns {*}
   */
  leer(clave, porDefecto = null) {
    const texto = this.almacen.getItem(this.claveReal(clave))
    if (texto === null) return porDefecto
    try {
      return JSON.parse(texto)
    } catch {
      return porDefecto
    }
  }

  /**
   * Guarda un valor como JSON.
   * @param {string} clave Clave lógica.
   * @param {*} valor Valor serializable.
   * @returns {boolean} true si se guardó; false si la caché está llena.
   */
  escribir(clave, valor) {
    try {
      this.almacen.setItem(this.claveReal(clave), JSON.stringify(valor))
      return true
    } catch (error) {
      console.error(`No se pudo guardar "${clave}" en la caché`, error)
      return false
    }
  }

  /**
   * Elimina una clave.
   * @param {string} clave Clave lógica.
   */
  borrar(clave) {
    this.almacen.removeItem(this.claveReal(clave))
  }

  /**
   * Borra todas las claves de AgriMarket (las que empiezan por el prefijo).
   */
  vaciar() {
    const claves = []
    for (let i = 0; i < this.almacen.length; i++) {
      const clave = this.almacen.key(i)
      if (clave?.startsWith(this.prefijo)) claves.push(clave)
    }
    claves.forEach((c) => this.almacen.removeItem(c))
  }

  /**
   * Calcula aproximadamente cuántos kilobytes ocupa AgriMarket en la caché.
   * @returns {number} Tamaño en KB.
   */
  tamanoKB() {
    let caracteres = 0
    for (let i = 0; i < this.almacen.length; i++) {
      const clave = this.almacen.key(i)
      if (clave?.startsWith(this.prefijo)) caracteres += clave.length + (this.almacen.getItem(clave)?.length ?? 0)
    }
    return Math.round((caracteres * 2) / 1024)
  }
}

/** Instancia única compartida por toda la aplicación. */
export const cache = new CacheService()
