<script setup>
/**
 * Panel del productor.
 * - Resumen: productos publicados, inventario, solicitudes pendientes y ventas aceptadas.
 * - Hallazgo H6: botón principal "+ Nuevo producto" arriba (antes se confundía con "Editar").
 * - Hallazgo H7: "Solicitudes recibidas" va justo debajo del resumen y la tarjeta Pendientes es clicable.
 * - HU02: lista "Mis productos" con editar, pausar/publicar y eliminar.
 * - HU05: aceptar o rechazar solicitudes (componente TarjetaSolicitud).
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, MapPin, Package, Boxes, Clock, HandCoins, Pencil, Trash2, Pause, Play, Inbox, PartyPopper, Eye } from 'lucide-vue-next'
import ImagenProducto from '../../components/ImagenProducto.vue'
import InsigniaEstado from '../../components/InsigniaEstado.vue'
import TarjetaSolicitud from '../../components/TarjetaSolicitud.vue'
import ModalBase from '../../components/ModalBase.vue'
import { productorActual } from '../../stores/sesion.js'
import { productosDe, estadoVisible, cambiarEstadoProducto, eliminarProducto } from '../../stores/productos.js'
import { solicitudesDe } from '../../stores/solicitudes.js'
import { avisar } from '../../stores/avisos.js'
import { pesos, numero, cantidadConUnidad } from '../../utils/formato.js'

const route = useRoute()
const router = useRouter()
const pestana = ref('pendientes')
const aEliminar = ref(null)
const seccionSolicitudes = ref(null)

/** Productor con sesión. */
const productor = computed(() => productorActual.value)
/** Productos del productor. */
const productos = computed(() => (productor.value ? productosDe(productor.value.id) : []))
/** Solicitudes recibidas por el productor. */
const solicitudes = computed(() => (productor.value ? solicitudesDe(productor.value.id) : []))
/** Solicitudes pendientes. */
const pendientes = computed(() => solicitudes.value.filter((s) => s.estado === 'pendiente'))
/** Solicitudes de la pestaña activa. */
const solicitudesVisibles = computed(() => (pestana.value === 'pendientes' ? pendientes.value : solicitudes.value.filter((s) => s.estado !== 'pendiente')))

/** Indicadores del resumen. */
const resumen = computed(() => ({
  publicados: productos.value.filter((p) => estadoVisible(p) === 'publicado').length,
  agotados: productos.value.filter((p) => estadoVisible(p) === 'agotado').length,
  inventario: productos.value.reduce((suma, p) => suma + Number(p.cantidad), 0),
  ventas: solicitudes.value.filter((s) => s.estado === 'aceptada').reduce((suma, s) => suma + s.total, 0),
  aceptadas: solicitudes.value.filter((s) => s.estado === 'aceptada').length
}))

/** Desplaza la página hasta la sección de solicitudes pendientes. */
function irASolicitudes() {
  pestana.value = 'pendientes'
  seccionSolicitudes.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * Pausa o vuelve a publicar un producto.
 * @param {Object} producto Producto.
 */
function alternarPausa(producto) {
  const nuevo = producto.estado === 'pausado' ? 'publicado' : 'pausado'
  cambiarEstadoProducto(producto.id, productor.value.id, nuevo)
  avisar('info', nuevo === 'pausado' ? `${producto.nombre} ya no se muestra en el catálogo.` : `${producto.nombre} volvió al catálogo.`)
}

/** Elimina el producto confirmado en el modal. */
function confirmarEliminar() {
  try {
    eliminarProducto(aEliminar.value.id, productor.value.id)
    avisar('exito', `Eliminaste ${aEliminar.value.nombre}.`)
  } catch (e) {
    avisar('error', e.message)
  }
  aEliminar.value = null
}

/** Quita el mensaje de bienvenida de la URL. */
function cerrarBienvenida() {
  router.replace({ query: {} })
}

// Al llegar desde la campana (#solicitudes) se baja a esa sección
onMounted(() => route.hash === '#solicitudes' && nextTick(irASolicitudes))
watch(() => route.hash, (hash) => hash === '#solicitudes' && irASolicitudes())
</script>

<template>
  <div v-if="productor" class="contenedor panel">
    <div v-if="route.query.bienvenida" class="bienvenida">
      <PartyPopper :size="26" />
      <div>
        <strong>¡Tu cuenta está lista, {{ productor.nombre.split(' ')[0] }}!</strong>
        <p>Publica tu primer producto para que los clientes lo encuentren en el catálogo.</p>
      </div>
      <button class="btn btn--sm btn--secundario" @click="cerrarBienvenida">Entendido</button>
    </div>

    <header class="cabecera">
      <div>
        <p class="etiqueta-seccion">PANEL DEL PRODUCTOR</p>
        <h1>Hola, {{ productor.finca }}</h1>
        <p class="texto-2 ubicacion"><MapPin :size="16" /> {{ productor.municipio }}, {{ productor.departamento }} · {{ productor.tipoProduccion }}</p>
      </div>
      <RouterLink to="/panel/producto/nuevo" class="btn btn--primario nuevo"><Plus :size="20" /> Nuevo producto</RouterLink>
    </header>

    <div class="resumen">
      <div class="tarjeta indicador">
        <span class="indicador__icono"><Package :size="20" /></span>
        <p class="indicador__valor">{{ resumen.publicados }}</p>
        <p class="indicador__texto">Productos publicados<span v-if="resumen.agotados"> · {{ resumen.agotados }} {{ resumen.agotados === 1 ? 'agotado' : 'agotados' }}</span></p>
      </div>
      <div class="tarjeta indicador">
        <span class="indicador__icono"><Boxes :size="20" /></span>
        <p class="indicador__valor">{{ numero(resumen.inventario) }}</p>
        <p class="indicador__texto">Unidades en inventario</p>
      </div>
      <button class="tarjeta indicador indicador--pendientes" :class="{ 'indicador--alerta': pendientes.length }" @click="irASolicitudes">
        <span class="indicador__icono"><Clock :size="20" /></span>
        <p class="indicador__valor">{{ pendientes.length }}</p>
        <p class="indicador__texto">Solicitudes pendientes · Ver</p>
      </button>
      <div class="tarjeta indicador">
        <span class="indicador__icono"><HandCoins :size="20" /></span>
        <p class="indicador__valor">{{ pesos(resumen.ventas) }}</p>
        <p class="indicador__texto">{{ resumen.aceptadas }} ventas aceptadas</p>
      </div>
    </div>

    <!-- Solicitudes recibidas (HU05) -->
    <section id="solicitudes" ref="seccionSolicitudes" class="tarjeta seccion">
      <div class="fila entre seccion__cabecera">
        <div>
          <p class="etiqueta-seccion">NOTIFICACIONES Y PEDIDOS</p>
          <h2 class="titulo-seccion">Solicitudes recibidas</h2>
        </div>
        <span v-if="pendientes.length" class="insignia insignia--amarillo">{{ pendientes.length }} {{ pendientes.length === 1 ? 'nueva' : 'nuevas' }}</span>
      </div>
      <div class="pestanas" role="tablist">
        <button role="tab" :aria-selected="pestana === 'pendientes'" :class="{ activa: pestana === 'pendientes' }" @click="pestana = 'pendientes'">Pendientes ({{ pendientes.length }})</button>
        <button role="tab" :aria-selected="pestana === 'respondidas'" :class="{ activa: pestana === 'respondidas' }" @click="pestana = 'respondidas'">Respondidas ({{ solicitudes.length - pendientes.length }})</button>
      </div>
      <div v-if="solicitudesVisibles.length" class="solicitudes">
        <TarjetaSolicitud v-for="s in solicitudesVisibles" :key="s.id" :solicitud="s" :productor-id="productor.id" />
      </div>
      <div v-else class="vacio vacio--compacto">
        <span class="vacio__icono"><Inbox :size="26" /></span>
        <p>{{ pestana === 'pendientes' ? 'No tienes solicitudes pendientes. Cuando un cliente pida un producto, te avisaremos con la campana.' : 'Todavía no has respondido solicitudes.' }}</p>
      </div>
    </section>

    <!-- Mis productos (HU02) -->
    <section class="tarjeta seccion">
      <div class="fila entre seccion__cabecera">
        <div>
          <p class="etiqueta-seccion">INVENTARIO</p>
          <h2 class="titulo-seccion">Mis productos</h2>
        </div>
        <span class="texto-2 texto-sm">{{ productos.length }} en total</span>
      </div>

      <ul v-if="productos.length" class="productos">
        <li v-for="p in productos" :key="p.id" class="producto" :class="{ 'producto--inactivo': estadoVisible(p) !== 'publicado' }">
          <ImagenProducto :producto="p" proporcion="1 / 1" class="producto__imagen" :apagada="estadoVisible(p) !== 'publicado'" />
          <div class="producto__texto">
            <div class="fila producto__titulo"><strong>{{ p.nombre }}</strong><InsigniaEstado tipo="producto" :estado="estadoVisible(p)" /></div>
            <span class="texto-2 texto-sm">{{ pesos(p.precio) }} / {{ p.unidad }} · {{ cantidadConUnidad(p.cantidad, p.unidad) }} disponibles</span>
          </div>
          <div class="producto__acciones">
            <RouterLink :to="{ name: 'producto', params: { id: p.id } }" class="btn btn--fantasma btn--sm" :class="{ invisible: p.estado === 'pausado' }" title="Ver en el catálogo"><Eye :size="16" /><span class="solo-escritorio">Ver</span></RouterLink>
            <RouterLink :to="{ name: 'producto-editar', params: { id: p.id } }" class="btn btn--secundario btn--sm"><Pencil :size="16" /> Editar</RouterLink>
            <button class="btn btn--secundario btn--sm" :title="p.estado === 'pausado' ? 'Volver a publicar' : 'Ocultar del catálogo'" @click="alternarPausa(p)">
              <template v-if="p.estado === 'pausado'"><Play :size="16" /> Publicar</template>
              <template v-else><Pause :size="16" /> Pausar</template>
            </button>
            <button class="btn btn--peligro btn--sm" aria-label="Eliminar" title="Eliminar" @click="aEliminar = p"><Trash2 :size="16" /></button>
          </div>
        </li>
      </ul>
      <div v-else class="vacio vacio--compacto">
        <span class="vacio__icono"><Package :size="26" /></span>
        <p>Aún no tienes productos. Publica el primero en menos de un minuto.</p>
        <RouterLink to="/panel/producto/nuevo" class="btn btn--primario"><Plus :size="18" /> Nuevo producto</RouterLink>
      </div>
    </section>

    <ModalBase v-if="aEliminar" titulo="Eliminar producto" @cerrar="aEliminar = null">
      <h2 class="modal-titulo">¿Eliminar {{ aEliminar.nombre }}?</h2>
      <p class="texto-2">Se quitará del catálogo y de tu inventario. Las solicitudes que ya recibiste se conservan. Esta acción no se puede deshacer.</p>
      <div class="modal-acciones">
        <button class="btn btn--secundario" @click="aEliminar = null">Cancelar</button>
        <button class="btn btn--peligro" @click="confirmarEliminar"><Trash2 :size="17" /> Eliminar</button>
      </div>
    </ModalBase>
  </div>
</template>

<style scoped>
.panel { padding-top: 26px; display: flex; flex-direction: column; gap: 20px; }
.bienvenida { display: flex; align-items: center; gap: 14px; padding: 16px 18px; border-radius: var(--radio-lg); background: var(--lima); color: var(--verde-950); }
.bienvenida div { flex: 1; }
.cabecera { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.cabecera h1 { font-size: clamp(26px, 4vw, 34px); font-weight: 800; letter-spacing: -.02em; }
.ubicacion { display: flex; align-items: center; gap: 6px; }
.nuevo { min-height: 52px; font-size: 16px; padding: 0 24px; }
.resumen { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.indicador { padding: 16px 18px; text-align: left; display: flex; flex-direction: column; gap: 2px; font: inherit; color: inherit; }
.indicador__icono { width: 36px; height: 36px; border-radius: 10px; background: var(--verde-100); color: var(--verde-700); display: grid; place-items: center; margin-bottom: 8px; }
.indicador__valor { font-size: 26px; font-weight: 800; letter-spacing: -.02em; }
.indicador__texto { font-size: 14px; color: var(--texto-2); }
.indicador--pendientes { cursor: pointer; }
.indicador--pendientes:hover { border-color: var(--verde-700); }
.indicador--alerta { background: #fffbea; border-color: #ecd98a; }
.indicador--alerta .indicador__icono { background: var(--amarillo); color: var(--amarillo-texto); }
.seccion { padding: clamp(16px, 3vw, 24px); scroll-margin-top: 90px; }
.seccion__cabecera { align-items: flex-start; margin-bottom: 14px; }
.pestanas { display: inline-flex; gap: 4px; background: var(--gris-suave); padding: 4px; border-radius: 10px; margin-bottom: 16px; }
.pestanas button { border: 0; background: none; padding: 8px 14px; border-radius: 8px; font-weight: 700; color: var(--texto-2); cursor: pointer; font-size: 14px; }
.pestanas .activa { background: var(--blanco); color: var(--texto); box-shadow: var(--sombra); }
.solicitudes { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 14px; }
.vacio--compacto { padding: 28px 16px; }
.productos { list-style: none; margin: 0; padding: 0; }
.producto { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid var(--borde); }
.producto:first-child { border-top: 0; }
.producto__imagen { width: 64px; flex: none; border-radius: 10px; }
.producto__texto { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.producto__titulo { gap: 8px; flex-wrap: wrap; }
.producto__titulo strong { font-size: 16px; }
.producto__acciones { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.invisible { visibility: hidden; }
.modal-titulo { font-size: 21px; font-weight: 800; margin-bottom: 6px; padding-right: 40px; }
.modal-acciones { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
@media (max-width: 900px) { .resumen { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .producto { flex-wrap: wrap; }
  .producto__acciones { width: 100%; justify-content: flex-start; padding-left: 78px; }
  .solo-escritorio { display: none; }
  .nuevo { width: 100%; }
  .solicitudes { grid-template-columns: 1fr; }
}
</style>
