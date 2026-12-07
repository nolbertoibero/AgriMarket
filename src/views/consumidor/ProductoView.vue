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