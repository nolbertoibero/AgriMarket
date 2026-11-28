<script setup>
/**
 * Detalle del producto + HU04 Generación de solicitud de compra.
 * - El consumidor elige la cantidad y envía la solicitud desde la misma publicación.
 * - No puede pedir más de lo disponible; si está agotado el formulario se deshabilita (H3).
 * - Hallazgo H2: la imagen es más pequeña y en celular la cantidad y el botón quedan fijos abajo.
 * - Hallazgo H13: el campo "Teléfono o correo" pasó a "Celular (WhatsApp)".
 */
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, MapPin, Leaf, Tractor, CalendarDays, Send, PackageX, ShieldCheck } from 'lucide-vue-next'
import ImagenProducto from '../../components/ImagenProducto.vue'
import SelectorCantidad from '../../components/SelectorCantidad.vue'
import TarjetaProducto from '../../components/TarjetaProducto.vue'
import { categoriaPorId } from '../../data/catalogos.js'
import { productoPorId, estadoVisible, productosDelCatalogo } from '../../stores/productos.js'
import { productorPorId } from '../../stores/sesion.js'
import { crearSolicitud, ultimoConsumidor } from '../../stores/solicitudes.js'
import { avisar } from '../../stores/avisos.js'
import { pesos, numero, cantidadConUnidad } from '../../utils/formato.js'

const props = defineProps({
  /** Id del producto (viene de la URL). */
  id: { type: String, required: true }
})
const router = useRouter()

/** Producto mostrado (null si no existe o está pausado). */
const producto = computed(() => {
  const p = productoPorId(props.id)
  return p && p.estado === 'publicado' ? p : null
})
/** Productor dueño. */
const productor = computed(() => (producto.value ? productorPorId(producto.value.productorId) : null))
/** true si no hay inventario. */
const agotado = computed(() => producto.value && estadoVisible(producto.value) === 'agotado')
/** Otros productos de la misma finca. */
const masDeLaFinca = computed(() =>
  producto.value ? productosDelCatalogo.value.filter((p) => p.productorId === producto.value.productorId && p.id !== producto.value.id).slice(0, 3) : []
)

const guardado = ultimoConsumidor()
const formulario = reactive({ nombre: guardado.nombre, celular: guardado.celular, cantidad: 1, nota: '' })
const errores = ref({})
const enviando = ref(false)

/** Total a pagar según la cantidad elegida. */
const total = computed(() => (producto.value ? (Number(formulario.cantidad) || 0) * producto.value.precio : 0))

/** Envía la solicitud y lleva a la pantalla "Solicitud enviada". */
function solicitar() {
  errores.value = {}
  enviando.value = true
  try {
    const solicitud = crearSolicitud(producto.value.id, { ...formulario })
    avisar('exito', 'Tu solicitud fue enviada al productor.')
    router.push({ name: 'solicitud', params: { id: solicitud.id }, query: { nueva: '1' } })
  } catch (e) {
    errores.value = e.errores ?? {}
    if (!e.errores) avisar('error', e.message)
    // En celular el botón está fijo abajo: se lleva al usuario al primer campo con error
    else nextTick(() => document.querySelector('.compra .campo--error input')?.focus())
  } finally {
    enviando.value = false
  }
}

/** Vuelve a la página anterior o al catálogo si se entró directo. */
function volver() {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'catalogo' })
}

// Si el inventario baja mientras el consumidor mira la página, ajusta la cantidad
watch(() => producto.value?.cantidad, (stock) => {
  if (stock && formulario.cantidad > stock) formulario.cantidad = stock
})
// Al cambiar de producto (enlaces "Más de esta finca") se reinicia la cantidad
watch(() => props.id, () => {
  formulario.cantidad = 1
  errores.value = {}
})
</script>

<template>
  <div class="contenedor detalle">
    <button class="btn btn--fantasma volver" @click="volver"><ArrowLeft :size="18" /> Volver al catálogo</button>

    <div v-if="!producto" class="tarjeta vacio">
      <span class="vacio__icono"><PackageX :size="28" /></span>
      <h2>Este producto ya no está disponible</h2>
      <p>Es posible que el productor lo haya retirado del catálogo.</p>
      <RouterLink to="/" class="btn btn--primario">Ver otros productos</RouterLink>
    </div>

    <template v-else>
      <div class="detalle__grilla">
        <section class="detalle__info">
          <ImagenProducto :producto="producto" proporcion="16 / 9" :apagada="agotado" class="detalle__imagen" />
          <div class="fila entre">
            <span class="etiqueta-seccion">{{ categoriaPorId(producto.categoria).nombre.toUpperCase() }}</span>
            <span v-if="agotado" class="insignia insignia--gris">Agotado</span>
            <span v-else class="insignia insignia--verde">{{ cantidadConUnidad(producto.cantidad, producto.unidad) }} disponibles</span>
          </div>
          <h1 class="detalle__nombre">{{ producto.nombre }}</h1>
          <p class="detalle__precio">{{ pesos(producto.precio) }} <small>/ {{ producto.unidad }}</small></p>
          <p v-if="producto.descripcion" class="detalle__descripcion">{{ producto.descripcion }}</p>

          <div class="trazabilidad">
            <p class="etiqueta-seccion"><Leaf :size="14" /> TRAZABILIDAD DEL PRODUCTO</p>
            <h2>{{ productor?.finca }}</h2>
            <ul>
              <li><MapPin :size="16" /> {{ productor?.municipio }}, {{ productor?.departamento }}</li>
              <li><Tractor :size="16" /> {{ productor?.tipoProduccion }} · {{ productor?.nombre }}</li>
              <li><CalendarDays :size="16" /> Publicado el {{ new Date(producto.creadoEn).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }) }}</li>
            </ul>
          </div>
        </section>

        <aside class="tarjeta compra" aria-labelledby="titulo-compra">
          <h2 id="titulo-compra" class="compra__titulo">Solicitar compra</h2>
          <p class="texto-2 texto-sm">El productor recibe tu solicitud y te contacta para acordar la entrega y el pago.</p>

          <div v-if="agotado" class="alerta alerta--aviso"><PackageX :size="18" /> Este producto está agotado. Vuelve pronto o revisa otros productos de {{ productor?.finca }}.</div>

          <form class="pila" novalidate @submit.prevent="solicitar">
            <fieldset :disabled="agotado" class="pila compra__campos">
              <div class="campo" :class="{ 'campo--error': errores.nombre }">
                <label for="c-nombre">Tu nombre</label>
                <input id="c-nombre" v-model="formulario.nombre" class="entrada" autocomplete="name" placeholder="Ej.: Juan Rodríguez" />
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
                  <span class="stock">Stock: {{ numero(producto.cantidad) }}</span>
                </div>
                <SelectorCantidad id="c-cantidad" v-model="formulario.cantidad" :maximo="Math.max(1, producto.cantidad)" :deshabilitado="agotado" />
                <span v-if="errores.cantidad" class="campo__error">{{ errores.cantidad }}</span>
              </div>
              <div class="campo">
                <label for="c-nota">Nota para el productor <span class="texto-3">(opcional)</span></label>
                <textarea id="c-nota" v-model="formulario.nota" class="entrada nota" maxlength="200" placeholder="Ej.: la recojo el sábado en la plaza" />
              </div>
            </fieldset>

            <!-- En celular este bloque queda fijo en la parte inferior (hallazgo H2) -->
            <div class="compra__barra">
              <div>
                <p class="texto-3 texto-sm">Total estimado</p>
                <p class="compra__total">{{ pesos(total) }}</p>
              </div>
              <button type="submit" class="btn btn--primario" :disabled="agotado || enviando"><Send :size="18" /> Solicitar compra</button>
            </div>
            <p class="compra__seguridad"><ShieldCheck :size="15" /> Tus datos solo se comparten con este productor.</p>
          </form>
        </aside>
      </div>

      <section v-if="masDeLaFinca.length" class="mas">
        <h2 class="titulo-seccion">Más de {{ productor?.finca }}</h2>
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
