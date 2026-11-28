<script setup>
/**
 * Tarjeta de producto del catálogo.
 * Hallazgo H14: toda la tarjeta es un enlace (antes solo respondía el botón).
 * Hallazgo H1: el precio se muestra con su unidad de venta ("$ 4.800 / libra").
 */
import { computed } from 'vue'
import { MapPin } from 'lucide-vue-next'
import ImagenProducto from './ImagenProducto.vue'
import { categoriaPorId } from '../data/catalogos.js'
import { estadoVisible } from '../stores/productos.js'
import { productorPorId } from '../stores/sesion.js'
import { pesos, numero } from '../utils/formato.js'

const props = defineProps({
  /** Producto a mostrar. */
  producto: { type: Object, required: true }
})

/** Productor dueño del producto. */
const productor = computed(() => productorPorId(props.producto.productorId))
/** true si el producto no tiene inventario. */
const agotado = computed(() => estadoVisible(props.producto) === 'agotado')
</script>

<template>
  <RouterLink :to="{ name: 'producto', params: { id: producto.id } }" class="tarjeta producto" :aria-label="`${producto.nombre}, ${pesos(producto.precio)} por ${producto.unidad}${agotado ? ', agotado' : ''}`">
    <ImagenProducto :producto="producto" :apagada="agotado" />
    <div class="producto__cuerpo">
      <div class="fila entre">
        <span class="etiqueta-seccion">{{ categoriaPorId(producto.categoria).nombre.toUpperCase() }}</span>
        <span v-if="agotado" class="insignia insignia--gris">Agotado</span>
        <span v-else class="insignia insignia--verde">{{ numero(producto.cantidad) }} disponibles</span>
      </div>
      <h3 class="producto__nombre">{{ producto.nombre }}</h3>
      <p class="producto__finca"><MapPin :size="14" /> {{ productor?.finca }} · {{ productor?.departamento }}</p>
      <div class="producto__pie">
        <p class="producto__precio">{{ pesos(producto.precio) }} <small>/ {{ producto.unidad }}</small></p>
        <span class="btn btn--primario btn--sm producto__ver" aria-hidden="true">Ver producto</span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.producto { display: flex; flex-direction: column; overflow: hidden; text-decoration: none; color: inherit; transition: transform .15s, box-shadow .15s, border-color .15s; }
.producto:hover { transform: translateY(-2px); border-color: var(--verde-200); box-shadow: 0 14px 30px rgba(24,40,28,.1); }
.producto__cuerpo { padding: 16px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
.producto__nombre { font-size: 18px; font-weight: 800; letter-spacing: -.01em; }
.producto__finca { display: flex; align-items: center; gap: 5px; color: var(--texto-2); font-size: 14px; }
.producto__pie { margin-top: auto; padding-top: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.producto__precio { font-size: 20px; font-weight: 800; white-space: nowrap; }
.producto__precio small { font-size: 13.5px; font-weight: 600; color: var(--texto-2); }
</style>
