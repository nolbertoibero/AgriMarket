<script setup>
/**
 * Insignia de color para el estado de un producto o de una solicitud.
 */
import { computed } from 'vue'
import { ESTADOS_PRODUCTO } from '../stores/productos.js'
import { ESTADOS_SOLICITUD } from '../stores/solicitudes.js'

const props = defineProps({
  /** Qué tipo de estado es. */
  tipo: { type: String, default: 'solicitud', validator: (v) => ['solicitud', 'producto'].includes(v) },
  /** Valor del estado (ej.: "pendiente", "agotado"). */
  estado: { type: String, required: true }
})

/** Etiqueta y clase de color del estado. */
const info = computed(() => (props.tipo === 'producto' ? ESTADOS_PRODUCTO : ESTADOS_SOLICITUD)[props.estado] ?? { etiqueta: props.estado, clase: 'gris' })
</script>

<template>
  <span class="insignia" :class="`insignia--${info.clase}`">{{ info.etiqueta }}</span>
</template>
