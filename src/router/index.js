import { createRouter, createWebHashHistory } from 'vue-router'
import { haySesion } from '../stores/sesion.js'

/**
 * Rutas de AgriMarket.
 * - Consumidor (sin cuenta): catálogo, detalle del producto, estado de sus solicitudes.
 * - Productor: ingreso, registro y panel (meta.requiereSesion).
 * Las vistas se cargan bajo demanda (lazy loading) para ahorrar datos móviles.
 */
const rutas = [
  { path: '/', name: 'catalogo', component: () => import('../views/consumidor/CatalogoView.vue'), meta: { titulo: 'Catálogo' } },
  { path: '/producto/:id', name: 'producto', component: () => import('../views/consumidor/ProductoView.vue'), props: true, meta: { titulo: 'Producto' } },
  { path: '/solicitud/:id', name: 'solicitud', component: () => import('../views/consumidor/SolicitudView.vue'), props: true, meta: { titulo: 'Tu solicitud' } },
  { path: '/mis-solicitudes', name: 'mis-solicitudes', component: () => import('../views/consumidor/MisSolicitudesView.vue'), meta: { titulo: 'Mis solicitudes' } },

  { path: '/ingresar', name: 'ingresar', component: () => import('../views/auth/IngresarView.vue'), meta: { soloInvitados: true, titulo: 'Ingresar' } },
  { path: '/registro', name: 'registro', component: () => import('../views/auth/RegistroView.vue'), meta: { soloInvitados: true, titulo: 'Crear cuenta' } },

  { path: '/panel', name: 'panel', component: () => import('../views/productor/PanelView.vue'), meta: { requiereSesion: true, titulo: 'Mi panel' } },
  { path: '/panel/producto/nuevo', name: 'producto-nuevo', component: () => import('../views/productor/ProductoFormView.vue'), meta: { requiereSesion: true, titulo: 'Nuevo producto' } },
  { path: '/panel/producto/:id/editar', name: 'producto-editar', component: () => import('../views/productor/ProductoFormView.vue'), props: true, meta: { requiereSesion: true, titulo: 'Editar producto' } },
  { path: '/panel/publicado/:id', name: 'producto-publicado', component: () => import('../views/productor/ProductoPublicadoView.vue'), props: true, meta: { requiereSesion: true, titulo: 'Producto publicado' } },

  { path: '/:pathMatch(.*)*', name: 'no-encontrado', component: () => import('../views/NoEncontradoView.vue'), meta: { titulo: 'Página no encontrada' } }
]

const router = createRouter({
  // Historial con "#" para que funcione en cualquier hosting estático sin configurar el servidor
  history: createWebHashHistory(),
  routes: rutas,
  /**
   * Sube al inicio de la página al cambiar de ruta (o recupera la posición al volver atrás).
   * @param {*} _destino Ruta destino.
   * @param {*} _origen Ruta origen.
   * @param {{left:number, top:number}|null} posicionGuardada Posición previa.
   * @returns {{top:number}|{left:number, top:number}}
   */
  scrollBehavior(_destino, _origen, posicionGuardada) {
    return posicionGuardada ?? { top: 0 }
  }
})

/**
 * Protege las rutas del productor y evita que alguien con sesión vuelva al login.
 * @param {import('vue-router').RouteLocationNormalized} destino Ruta a la que se va.
 * @returns {true|Object} true para continuar o la ruta de redirección.
 */
router.beforeEach((destino) => {
  if (destino.meta.requiereSesion && !haySesion.value) return { name: 'ingresar', query: { volver: destino.fullPath } }
  if (destino.meta.soloInvitados && haySesion.value) return { name: 'panel' }
  return true
})

/**
 * Actualiza el título de la pestaña del navegador.
 * @param {import('vue-router').RouteLocationNormalized} destino Ruta actual.
 */
router.afterEach((destino) => {
  document.title = `${destino.meta.titulo ?? 'AgriMarket'} · AgriMarket`
})

export default router
