<script setup>
/**
 * Detalle del producto + HU04 Generación de solicitud de compra.
 */

import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import {
  ArrowLeft,
  MapPin,
  Leaf,
  Tractor,
  CalendarDays,
  Send,
  PackageX,
  ShieldCheck
} from 'lucide-vue-next'

import ImagenProducto from '../../components/ImagenProducto.vue'
import SelectorCantidad from '../../components/SelectorCantidad.vue'
import TarjetaProducto from '../../components/TarjetaProducto.vue'

import { categoriaPorId } from '../../data/catalogos.js'

import {
  productoPorId,
  productosDelCatalogo
} from '../../stores/productos.js'

import { productorPorId } from '../../stores/sesion.js'

import {
  crearSolicitud,
  ultimoConsumidor,
  stockDisponibleParaSolicitar
} from '../../stores/solicitudes.js'

import { avisar } from '../../stores/avisos.js'

import {
  pesos,
  numero,
  cantidadConUnidad
} from '../../utils/formato.js'


// ==========================================
// 1. CONFIGURACIÓN INICIAL
// ==========================================

const props = defineProps({
  id: { type: String, required: true }
})

const router = useRouter()


// ==========================================
// 2. INFORMACIÓN DEL PRODUCTO
// ==========================================

const producto = computed(() => {
  const p = productoPorId(props.id)

  return p && p.estado === 'publicado' ? p : null
})

const productor = computed(() =>
  producto.value
    ? productorPorId(producto.value.productorId)
    : null
)


// ==========================================
// 3. CONTROL DE INVENTARIO
// ==========================================

/**
 * Unidades que realmente pueden solicitarse.
 */
const stockSolicitable = computed(() => {
  if (!producto.value) return 0

  return stockDisponibleParaSolicitar(producto.value.id)
})

/**
 * Producto físicamente agotado.
 */
const agotado = computed(() =>
  Number(producto.value?.cantidad ?? 0) <= 0
)

/**
 * Producto con inventario físico, pero totalmente reservado.
 */
const reservadoTemporalmente = computed(() =>
  !agotado.value && stockSolicitable.value <= 0
)

/**
 * Bloquea las compras cuando no existen unidades disponibles.
 */
const sinDisponibilidad = computed(() =>
  agotado.value || reservadoTemporalmente.value
)


// ==========================================
// 4. PRODUCTOS RELACIONADOS
// ==========================================

const masDeLaFinca = computed(() =>
  producto.value
    ? productosDelCatalogo.value
        .filter((p) =>
          p.productorId === producto.value.productorId &&
          p.id !== producto.value.id
        )
        .slice(0, 3)
    : []
)


// ==========================================
// 5. FORMULARIO DE COMPRA
// ==========================================

const guardado = ultimoConsumidor()

const formulario = reactive({
  nombre: guardado.nombre,
  celular: guardado.celular,
  cantidad: 1,
  nota: ''
})

const errores = ref({})
const enviando = ref(false)


// ==========================================
// 6. CÁLCULO DEL TOTAL
// ==========================================

const total = computed(() => {
  if (!producto.value || sinDisponibilidad.value) {
    return 0
  }

  return (
    (Number(formulario.cantidad) || 0) *
    producto.value.precio
  )
})


// ==========================================
// 7. ENVIAR SOLICITUD
// ==========================================

function solicitar() {
  errores.value = {}

  if (sinDisponibilidad.value || !producto.value) {
    avisar('error', 'Este producto no tiene unidades disponibles.')
    return
  }

  enviando.value = true

  try {
    const solicitud = crearSolicitud(
      producto.value.id,
      { ...formulario }
    )

    avisar('exito', 'Tu solicitud fue enviada al productor.')

    router.push({
      name: 'solicitud',
      params: { id: solicitud.id },
      query: { nueva: '1' }
    })

  } catch (e) {
    errores.value = e.errores ?? {}

    if (!e.errores) {
      avisar('error', e.message)
    } else {
      nextTick(() =>
        document
          .querySelector('.compra .campo--error input')
          ?.focus()
      )
    }

  } finally {
    enviando.value = false
  }
}


// ==========================================
// 8. NAVEGACIÓN
// ==========================================

function volver() {
  if (window.history.state?.back) {
    router.back()
  } else {
    router.push({ name: 'catalogo' })
  }
}


// ==========================================
// 9. ACTUALIZACIÓN AUTOMÁTICA DEL STOCK
// ==========================================

/**
 * Si cambia la disponibilidad mientras el consumidor
 * permanece en la pantalla, ajusta la cantidad seleccionada.
 */
watch(stockSolicitable, (stock) => {
  const cantidadActual =
    Number(formulario.cantidad) || 1

  if (stock <= 0) {
    formulario.cantidad = 1

  } else if (cantidadActual > stock) {
    formulario.cantidad = stock
  }
})

/**
 * Al cambiar de producto, reinicia el formulario.
 */
watch(() => props.id, () => {
  formulario.cantidad = 1
  errores.value = {}
})

</script>
<template>
  <div class="contenedor detalle">
    <button class="btn btn--fantasma volver" @click="volver"><ArrowLeft :size="18" /> Volver al cat├ílogo</button>

    <div v-if="!producto" class="tarjeta vacio">
      <span class="vacio__icono"><PackageX :size="28" /></span>
      <h2>Este producto ya no est├í disponible</h2>
      <p>Es posible que el productor lo haya retirado del cat├ílogo.</p>
      <RouterLink to="/" class="btn btn--primario">Ver otros productos</RouterLink>
    </div>

    <template v-else>
      <div class="detalle__grilla">
        <section class="detalle__info">
          <ImagenProducto :producto="producto" proporcion="16 / 9" :apagada="sinDisponibilidad" class="detalle__imagen" />
          <div class="fila entre">
            <span class="etiqueta-seccion">{{ categoriaPorId(producto.categoria).nombre.toUpperCase() }}</span>
            <span v-if="agotado" class="insignia insignia--gris">Agotado</span>
            <span v-else-if="reservadoTemporalmente" class="insignia insignia--gris">Temporalmente reservado</span>
            <span v-else class="insignia insignia--verde"> {{ cantidadConUnidad(stockSolicitable, producto.unidad) }} disponibles</span>
          </div>
          <h1 class="detalle__nombre">{{ producto.nombre }}</h1>
          <p class="detalle__precio">{{ pesos(producto.precio) }} <small>/ {{ producto.unidad }}</small></p>
          <p v-if="producto.descripcion" class="detalle__descripcion">{{ producto.descripcion }}</p>

          <div class="trazabilidad">
            <p class="etiqueta-seccion"><Leaf :size="14" /> TRAZABILIDAD DEL PRODUCTO</p>
            <h2>{{ productor?.finca }}</h2>
            <ul>
              <li><MapPin :size="16" /> {{ productor?.municipio }}, {{ productor?.departamento }}</li>
              <li><Tractor :size="16" /> {{ productor?.tipoProduccion }} ┬À {{ productor?.nombre }}</li>
              <li><CalendarDays :size="16" /> Publicado el {{ new Date(producto.creadoEn).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }) }}</li>
            </ul>
          </div>
        </section>

        <aside class="tarjeta compra" aria-labelledby="titulo-compra">
          <h2 id="titulo-compra" class="compra__titulo">Solicitar compra</h2>
          <p class="texto-2 texto-sm">El productor recibe tu solicitud y te contacta para acordar la entrega y el pago.</p>

          <div v-if="agotado" class="alerta alerta--aviso"> <PackageX :size="18" />Este producto está agotado. Vuelve pronto o revisa otros productos de {{ productor?.finca }}.</div>
          <div v-else-if="reservadoTemporalmente" class="alerta alerta--aviso"><PackageX :size="18" /> Todas las unidades disponibles están reservadas temporalmente por otros compradores. Puedes revisar otros productos de {{ productor?.finca }}.</div>

          <form class="pila" novalidate @submit.prevent="solicitar">
            <fieldset :disabled="sinDisponibilidad" class="pila compra__campos">
              <div class="campo" :class="{ 'campo--error': errores.nombre }">
                <label for="c-nombre">Tu nombre</label>
                <input id="c-nombre" v-model="formulario.nombre" class="entrada" autocomplete="name" placeholder="Ej.: Juan Rodr├¡guez" />
                <span v-if="errores.nombre" class="campo__error">{{ errores.nombre }}</span>
              </div>
              <div class="campo" :class="{ 'campo--error': errores.celular }">
                <label for="c-celular">Celular (WhatsApp)</label>
                <input id="c-celular" v-model="formulario.celular" class="entrada" type="tel" inputmode="tel" autocomplete="tel" placeholder="310 885 4796" />
                <span v-if="errores.celular" class="campo__error">{{ errores.celular }}</span>
              </div>
              <div class="campo" :class="{ 'campo--error': errores.cantidad }">
                <div class="fila entre">
                  <label for="c-cantidad">Cantidad ({{ producto.unidad }})</label>
                  <span class="stock"> Disponible: {{ numero(stockSolicitable) }} </span>
                </div>
                <SelectorCantidad id="c-cantidad" v-model="formulario.cantidad" :maximo="Math.max(1, stockSolicitable)" :deshabilitado="sinDisponibilidad"
/>
                <span v-if="errores.cantidad" class="campo__error">{{ errores.cantidad }}</span>
              </div>
              <div class="campo">
                <label for="c-nota">Nota para el productor <span class="texto-3">(opcional)</span></label>
                <textarea id="c-nota" v-model="formulario.nota" class="entrada nota" maxlength="200" placeholder="Ej.: la recojo el s├íbado en la plaza" />
              </div>
            </fieldset>

            <!-- En celular este bloque queda fijo en la parte inferior (hallazgo H2) -->
            <div class="compra__barra">
              <div>
                <p class="texto-3 texto-sm">Total estimado</p>
                <p class="compra__total">{{ pesos(total) }}</p>
              </div>
              <button type="submit" class="btn btn--primario" :disabled="sinDisponibilidad || enviando"><Send :size="18" /> Solicitar compra </button>
            </div>
            <p class="compra__seguridad"><ShieldCheck :size="15" /> Tus datos solo se comparten con este productor.</p>
          </form>
        </aside>
      </div>

      <section v-if="masDeLaFinca.length" class="mas">
        <h2 class="titulo-seccion">M├ís de {{ productor?.finca }}</h2>
        <div class="mas__grilla">
          <TarjetaProducto v-for="p in masDeLaFinca" :key="p.id" :producto="p" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.detalle { padding-top: 18px; }
.volver { margin-left: -10px; margin-bottom: 10px; }
.detalle__grilla { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(320px, 1fr); gap: 28px; align-items: start; }
.detalle__info { display: flex; flex-direction: column; gap: 12px; }
.detalle__imagen { border-radius: var(--radio-lg); max-height: 340px; }
.detalle__nombre { font-size: clamp(28px, 4vw, 40px); font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
.detalle__precio { font-size: 28px; font-weight: 800; color: var(--verde-700); }
.detalle__precio small { font-size: 16px; color: var(--texto-2); font-weight: 600; }
.detalle__descripcion { font-size: 17px; color: var(--texto-2); max-width: 60ch; }
.trazabilidad { background: var(--blanco); border: 1px solid var(--borde); border-radius: var(--radio-lg); padding: 18px 20px; margin-top: 4px; }
.trazabilidad .etiqueta-seccion { display: flex; align-items: center; gap: 6px; }
.trazabilidad h2 { font-size: 20px; font-weight: 800; margin: 4px 0 8px; }
.trazabilidad ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; color: var(--texto-2); font-size: 15px; }
.trazabilidad li { display: flex; align-items: center; gap: 8px; }
.compra { padding: 22px; position: sticky; top: 90px; display: flex; flex-direction: column; gap: 14px; }
.compra__titulo { font-size: 21px; font-weight: 800; }
.compra__campos { border: 0; padding: 0; margin: 0; min-width: 0; }
.compra__campos:disabled { opacity: .6; }
.stock { font-weight: 800; color: var(--verde-700); font-size: 14px; }
.nota { min-height: 70px; }
.compra__barra { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 14px; border-top: 1px solid var(--borde); }
.compra__total { font-size: 24px; font-weight: 800; }
.compra__seguridad { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--texto-3); }
.mas { margin-top: 44px; }
.mas__grilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 18px; margin-top: 14px; }
@media (max-width: 860px) {
  .detalle__grilla { grid-template-columns: 1fr; }
  .compra { position: static; padding-bottom: 96px; }
  .compra__barra { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; background: var(--marfil); border-top: 1px solid var(--borde); padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px)); box-shadow: 0 -8px 24px rgba(24,40,28,.08); }
  .detalle__imagen { max-height: 220px; }
}
</style>
