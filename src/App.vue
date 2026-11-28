<script setup>
/**
 * Componente raíz: encabezado, contenido de la ruta actual, pie de página y avisos.
 */
import EncabezadoSitio from './components/EncabezadoSitio.vue'
import PieSitio from './components/PieSitio.vue'
import AvisosEmergentes from './components/AvisosEmergentes.vue'
</script>

<template>
  <a href="#contenido" class="saltar">Saltar al contenido</a>
  <EncabezadoSitio />
  <main id="contenido" class="principal">
    <RouterView />
  </main>
  <PieSitio />
  <AvisosEmergentes />
</template>

<style>
.principal { min-height: calc(100vh - 200px); padding-bottom: 56px; }
.saltar { position: absolute; left: -999px; top: 8px; background: var(--verde-900); color: #fff; padding: 8px 14px; border-radius: 8px; z-index: 100; }
.saltar:focus { left: 8px; }
</style>
