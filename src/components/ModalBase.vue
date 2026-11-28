<script setup>
/**
 * Ventana modal reutilizable. Se cierra con Escape, con la X o haciendo clic fuera.
 */
import { onMounted, onBeforeUnmount } from 'vue'
import { X } from 'lucide-vue-next'

defineProps({
  /** Título accesible del diálogo. */
  titulo: { type: String, required: true }
})
const emit = defineEmits(['cerrar'])

/**
 * Cierra el modal al presionar Escape.
 * @param {KeyboardEvent} evento Tecla presionada.
 */
function alPresionar(evento) {
  if (evento.key === 'Escape') emit('cerrar')
}

onMounted(() => {
  window.addEventListener('keydown', alPresionar)
  document.body.style.overflow = 'hidden' // evita que la página de fondo se desplace
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', alPresionar)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div class="velo" @click.self="emit('cerrar')">
      <div class="modal" role="dialog" aria-modal="true" :aria-label="titulo">
        <button class="btn-icono cerrar" aria-label="Cerrar" @click="emit('cerrar')"><X :size="18" /></button>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.cerrar { position: absolute; top: 14px; right: 14px; }
</style>
