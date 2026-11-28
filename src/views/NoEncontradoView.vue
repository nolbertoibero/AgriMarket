<script setup>
/**
 * Página que se muestra cuando la dirección no existe.
 */
import { Sprout } from 'lucide-vue-next'
</script>

<template>
  <div class="contenedor">
    <div class="tarjeta vacio no-encontrado">
      <span class="vacio__icono"><Sprout :size="28" /></span>
      <h1 class="titulo-seccion">Esta página no existe</h1>
      <p>Revisa la dirección o vuelve al catálogo para seguir comprando.</p>
      <RouterLink to="/" class="btn btn--primario">Ir al catálogo</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.no-encontrado { margin-top: 40px; }
</style>
