<script setup>
/**
 * HU02 – Publicar o editar un producto.
 * - Campos: nombre, descripción, categoría, unidad de venta, precio, cantidad y foto.
 * - No se puede publicar sin precio o sin cantidad (el botón se habilita al completarlos).
 * - Hallazgo H1: se agregó "Unidad de venta"; hallazgo H5: "Tomar o subir foto" en vez de URL.
 * - Vista previa en vivo de cómo se verá la tarjeta en el catálogo.
 */
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Info, Save, Send, CircleAlert } from 'lucide-vue-next'
import SubirFoto from '../../components/SubirFoto.vue'
import TarjetaProducto from '../../components/TarjetaProducto.vue'
import { CATEGORIAS, UNIDADES } from '../../data/catalogos.js'
import { productorActual } from '../../stores/sesion.js'
import { productoPorId, crearProducto, actualizarProducto } from '../../stores/productos.js'
import { avisar } from '../../stores/avisos.js'
import { pesos } from '../../utils/formato.js'

const props = defineProps({
  /** Id del producto a editar (vacío = producto nuevo). */
  id: { type: String, default: '' }
})
const router = useRouter()

/** Producto original cuando se edita. */
const original = props.id ? productoPorId(props.id) : null
/** true si el producto a editar no existe o no es de este productor. */
const noPermitido = Boolean(props.id) && (!original || original.productorId !== productorActual.value?.id)
const editando = Boolean(original) && !noPermitido

const formulario = reactive({
  nombre: original?.nombre ?? '',
  descripcion: original?.descripcion ?? '',
  categoria: original?.categoria ?? 'hortalizas',
  unidad: original?.unidad ?? 'libra',
  precio: original?.precio ?? '',
  cantidad: original?.cantidad ?? '',
  foto: original?.foto ?? null
})
const errores = ref({})

/** HU02: el botón solo se habilita con precio y cantidad. */
const faltaPrecioOCantidad = computed(() => formulario.precio === '' || formulario.cantidad === '')

/** Producto "de mentira" para la vista previa de la tarjeta. */
const vistaPrevia = computed(() => ({
  id: original?.id ?? 'vista-previa',
  productorId: productorActual.value?.id,
  nombre: formulario.nombre || 'Nombre del producto',
  descripcion: formulario.descripcion,
  categoria: formulario.categoria,
  unidad: formulario.unidad,
  precio: Number(formulario.precio) || 0,
  cantidad: Number(formulario.cantidad) || 0,
  foto: formulario.foto,
  estado: 'publicado'
}))

/** Guarda el producto y lleva a la confirmación (nuevo) o al panel (edición). */
function guardar() {
  errores.value = {}
  try {
    if (editando) {
      actualizarProducto(original.id, productorActual.value.id, { ...formulario })
      avisar('exito', 'Cambios guardados. El catálogo ya muestra la información nueva.')
      router.push({ name: 'panel' })
    } else {
      const producto = crearProducto(productorActual.value.id, { ...formulario })
      router.push({ name: 'producto-publicado', params: { id: producto.id } })
    }
  } catch (e) {
    errores.value = e.errores ?? {}
    avisar('error', e.message)
  }
}

/**
 * Quita el error de un campo cuando el productor lo corrige.
 * @param {string} campo Nombre del campo.
 */
function limpiar(campo) {
  if (errores.value[campo]) {
    const copia = { ...errores.value }
    delete copia[campo]
    errores.value = copia
  }
}
</script>

<template>
  <div class="contenedor formulario">
    <RouterLink to="/panel" class="btn btn--fantasma volver"><ArrowLeft :size="18" /> Volver a mi panel</RouterLink>

    <div v-if="noPermitido" class="tarjeta vacio">
      <span class="vacio__icono"><CircleAlert :size="28" /></span>
      <h1 class="titulo-seccion">No encontramos este producto</h1>
      <p>Puede que lo hayas eliminado o que pertenezca a otro productor.</p>
      <RouterLink to="/panel" class="btn btn--primario">Ir a mi panel</RouterLink>
    </div>

    <div v-else class="formulario__grilla">
      <form class="tarjeta pila caja" novalidate @submit.prevent="guardar">
        <div>
          <p class="etiqueta-seccion">INVENTARIO</p>
          <h1 class="titulo-seccion">{{ editando ? 'Editar producto' : 'Publicar producto' }}</h1>
        </div>

        <div class="campo" :class="{ 'campo--error': errores.nombre }">
          <label for="p-nombre">Nombre</label>
          <input id="p-nombre" v-model="formulario.nombre" class="entrada" maxlength="60" placeholder="Ej.: Papa criolla" @input="limpiar('nombre')" />
          <span v-if="errores.nombre" class="campo__error">{{ errores.nombre }}</span>
        </div>

        <div class="campo">
          <label for="p-descripcion">Descripción <span class="texto-3">(opcional)</span></label>
          <textarea id="p-descripcion" v-model="formulario.descripcion" class="entrada" maxlength="240" placeholder="Ej.: Cosechada esta semana y seleccionada a mano." />
          <span class="campo__ayuda">{{ formulario.descripcion.length }}/240</span>
        </div>

        <div class="grid-2">
          <div class="campo" :class="{ 'campo--error': errores.categoria }">
            <label for="p-categoria">Categoría</label>
            <select id="p-categoria" v-model="formulario.categoria" class="entrada">
              <option v-for="c in CATEGORIAS" :key="c.id" :value="c.id">{{ c.nombre }}</option>
            </select>
          </div>
          <div class="campo" :class="{ 'campo--error': errores.unidad }">
            <label for="p-unidad">Unidad de venta</label>
            <select id="p-unidad" v-model="formulario.unidad" class="entrada">
              <option v-for="u in UNIDADES" :key="u" :value="u">{{ u[0].toUpperCase() + u.slice(1) }}</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="campo" :class="{ 'campo--error': errores.precio }">
            <label for="p-precio">Precio por {{ formulario.unidad }} (COP)</label>
            <input id="p-precio" v-model.number="formulario.precio" class="entrada" type="number" inputmode="numeric" min="50" step="50" placeholder="4800" @input="limpiar('precio')" />
            <span v-if="errores.precio" class="campo__error">{{ errores.precio }}</span>
            <span v-else-if="formulario.precio" class="campo__ayuda">Se mostrará como {{ pesos(formulario.precio) }} / {{ formulario.unidad }}</span>
          </div>
          <div class="campo" :class="{ 'campo--error': errores.cantidad }">
            <label for="p-cantidad">Cantidad disponible</label>
            <input id="p-cantidad" v-model.number="formulario.cantidad" class="entrada" type="number" inputmode="numeric" min="1" step="1" placeholder="35" @input="limpiar('cantidad')" />
            <span v-if="errores.cantidad" class="campo__error">{{ errores.cantidad }}</span>
          </div>
        </div>

        <div class="campo">
          <span class="campo__etiqueta">Foto del producto</span>
          <SubirFoto v-model="formulario.foto" />
        </div>

        <p v-if="faltaPrecioOCantidad" class="alerta alerta--aviso"><Info :size="18" /> Completa precio y cantidad para habilitar la publicación.</p>

        <button type="submit" class="btn btn--primario btn--bloque" :disabled="faltaPrecioOCantidad">
          <template v-if="editando"><Save :size="18" /> Guardar cambios</template>
          <template v-else><Send :size="18" /> Publicar producto</template>
        </button>
      </form>

      <aside class="previa" aria-label="Vista previa">
        <p class="etiqueta-seccion">ASÍ LO VERÁN LOS CLIENTES</p>
        <div class="previa__tarjeta" inert>
          <TarjetaProducto :producto="vistaPrevia" />
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.formulario { padding-top: 18px; }
.volver { margin-left: -10px; margin-bottom: 10px; }
.formulario__grilla { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(260px, 1fr); gap: 28px; align-items: start; }
.caja { padding: clamp(20px, 3vw, 30px); }
.previa { position: sticky; top: 90px; display: flex; flex-direction: column; gap: 10px; }
.previa__tarjeta { pointer-events: none; max-width: 340px; }
@media (max-width: 860px) {
  .formulario__grilla { grid-template-columns: 1fr; }
  .previa { position: static; order: -1; }
  .previa__tarjeta { max-width: 300px; }
}
</style>
