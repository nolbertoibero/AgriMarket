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
      <div class="no-encontrado__acciones">
        <button type="button" class="btn" @click="$router.back()">Volver atrás</button>
        <RouterLink to="/" class="btn btn--primario">Ir al catálogo</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.no-encontrado { margin-top: 40px; }
.no-encontrado__acciones { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
</style>
