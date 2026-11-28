<script setup>
/**
 * Logotipo de AgriMarket (brote dentro de un cuadro verde) con nombre y lema.
 */
import { Sprout } from 'lucide-vue-next'

defineProps({
  /** Oculta el lema en pantallas pequeñas o en el pie. */
  sinLema: { type: Boolean, default: false },
  /** Versión clara para fondos oscuros. */
  claro: { type: Boolean, default: false }
})
</script>

<template>
  <span class="logo" :class="{ 'logo--claro': claro }">
    <span class="logo__icono"><Sprout :size="20" /></span>
    <span class="logo__texto">
      <strong>AgriMarket</strong>
      <small v-if="!sinLema">Del campo a tu mesa</small>
    </span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 10px; color: var(--texto); }
.logo__icono { width: 38px; height: 38px; border-radius: 10px; background: var(--verde-700); color: #fff; display: grid; place-items: center; flex: none; }
.logo__texto { display: flex; flex-direction: column; line-height: 1.15; }
.logo__texto strong { font-size: 17px; font-weight: 800; letter-spacing: -.01em; }
.logo__texto small { font-size: 12px; color: var(--texto-3); }
.logo--claro { color: #fff; }
.logo--claro .logo__icono { background: #fff; color: var(--verde-700); }
.logo--claro small { color: rgba(255,255,255,.7); }
</style>
