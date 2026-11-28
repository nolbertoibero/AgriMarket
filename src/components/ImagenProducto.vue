<script setup>
/**
 * Imagen de un producto. Si el productor subió una foto se muestra; si no, se muestra
 * un recuadro con las iniciales y el color de la categoría (como en el prototipo: "PA", "TO").
 */
import { computed } from 'vue'
import { categoriaPorId } from '../data/catalogos.js'
import { iniciales } from '../utils/formato.js'

const props = defineProps({
  /** Producto con nombre, categoría y foto opcional. */
  producto: { type: Object, required: true },
  /** Proporción ancho/alto del recuadro (ej.: "4 / 3"). */
  proporcion: { type: String, default: '4 / 3' },
  /** Muestra la imagen en escala de grises (producto agotado). */
  apagada: { type: Boolean, default: false }
})

/** Colores de la categoría para el recuadro sin foto. */
const categoria = computed(() => categoriaPorId(props.producto.categoria))
</script>

<template>
  <div class="imagen" :class="{ 'imagen--apagada': apagada }" :style="{ aspectRatio: proporcion, background: categoria.color, color: categoria.texto }">
    <img v-if="producto.foto" :src="producto.foto" :alt="`Foto de ${producto.nombre}`" loading="lazy" />
    <span v-else class="imagen__iniciales" aria-hidden="true">{{ iniciales(producto.nombre) }}</span>
  </div>
</template>

<style scoped>
.imagen { position: relative; overflow: hidden; display: grid; place-items: center; width: 100%;
  background-image: radial-gradient(circle at 75% 20%, rgba(255,255,255,.6) 0 18%, transparent 40%); }
.imagen img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.imagen__iniciales { font-size: clamp(22px, 4vw, 34px); font-weight: 800; opacity: .55; letter-spacing: .04em; }
.imagen--apagada { filter: grayscale(.85); opacity: .75; }
</style>
