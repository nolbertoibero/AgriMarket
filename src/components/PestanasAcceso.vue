<script setup>
/**
 * Pestañas "Ingresar / Registrarme" de las pantallas de acceso del productor (igual que el prototipo).
 */
defineProps({
  /** Pestaña activa. */
  activa: { type: String, required: true, validator: (v) => ['ingresar', 'registro'].includes(v) }
})
</script>

<template>
  <nav class="pestanas" aria-label="Acceso de productores">
    <RouterLink to="/ingresar" :class="{ activa: activa === 'ingresar' }" :aria-current="activa === 'ingresar' ? 'page' : undefined">Ingresar</RouterLink>
    <RouterLink to="/registro" :class="{ activa: activa === 'registro' }" :aria-current="activa === 'registro' ? 'page' : undefined">Registrarme</RouterLink>
  </nav>
</template>

<style scoped>
.pestanas { display: grid; grid-template-columns: 1fr 1fr; background: var(--gris-suave); border-radius: 12px; padding: 5px; margin-bottom: 24px; }
.pestanas a { text-align: center; padding: 11px; border-radius: 9px; font-weight: 800; color: var(--texto); text-decoration: none; }
.pestanas a.activa { background: var(--verde-700); color: #fff; box-shadow: 0 2px 8px rgba(29,107,53,.25); }
</style>
