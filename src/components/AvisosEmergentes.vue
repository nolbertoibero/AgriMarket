<script setup>
/**
 * Dibuja los avisos emergentes publicados con avisar() (stores/avisos.js).
 */
import { CircleCheck, CircleAlert, Info, X } from 'lucide-vue-next'
import { avisos, cerrarAviso } from '../stores/avisos.js'

const ICONOS = { exito: CircleCheck, error: CircleAlert, info: Info }
</script>

<template>
  <div class="avisos" aria-live="polite">
    <TransitionGroup name="aviso">
      <div v-for="a in avisos.lista" :key="a.id" class="aviso" :class="`aviso--${a.tipo}`" role="status">
        <component :is="ICONOS[a.tipo]" :size="20" />
        <p>{{ a.mensaje }}</p>
        <button aria-label="Cerrar aviso" @click="cerrarAviso(a.id)"><X :size="16" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.avisos { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); width: min(420px, calc(100vw - 24px)); display: flex; flex-direction: column; gap: 10px; z-index: 90; }
.aviso { display: flex; align-items: flex-start; gap: 10px; padding: 14px 16px; border-radius: 14px; background: var(--verde-950); color: #fff; box-shadow: var(--sombra-alta); font-size: 15px; font-weight: 500; }
.aviso p { flex: 1; }
.aviso--exito svg:first-child { color: var(--lima); }
.aviso--error { background: #4a1712; }
.aviso--error svg:first-child { color: #ffb4a8; }
.aviso button { background: none; border: 0; color: #b9c8bb; cursor: pointer; padding: 2px; }
.aviso-enter-active, .aviso-leave-active { transition: all .25s ease; }
.aviso-enter-from, .aviso-leave-to { opacity: 0; transform: translateY(12px); }
</style>
