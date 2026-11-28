<script setup>
/**
 * Selector de cantidad con botones − y +. No permite pasar del máximo disponible (HU04).
 */
import { Minus, Plus } from 'lucide-vue-next'

const props = defineProps({
  /** Cantidad elegida (v-model). */
  modelValue: { type: [Number, String], required: true },
  /** Cantidad máxima (inventario). */
  maximo: { type: Number, required: true },
  /** Id del input (para asociarlo a su etiqueta). */
  id: { type: String, default: 'cantidad' },
  /** Deshabilita el selector (producto agotado). */
  deshabilitado: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue'])

/**
 * Suma o resta unidades respetando los límites 1 y máximo.
 * @param {number} paso +1 o -1.
 */
function cambiar(paso) {
  const actual = Number(props.modelValue) || 0
  emit('update:modelValue', Math.min(props.maximo, Math.max(1, actual + paso)))
}

/**
 * Actualiza el valor escrito a mano (la validación final la hace el formulario).
 * @param {Event} evento Evento input.
 */
function escribir(evento) {
  const valor = evento.target.value
  emit('update:modelValue', valor === '' ? '' : Math.floor(Number(valor)))
}
</script>

<template>
  <div class="selector" :class="{ 'selector--off': deshabilitado }">
    <button type="button" :disabled="deshabilitado || Number(modelValue) <= 1" aria-label="Quitar uno" @click="cambiar(-1)"><Minus :size="18" /></button>
    <input :id="id" type="number" inputmode="numeric" min="1" :max="maximo" :value="modelValue" :disabled="deshabilitado" @input="escribir" />
    <button type="button" :disabled="deshabilitado || Number(modelValue) >= maximo" aria-label="Agregar uno" @click="cambiar(1)"><Plus :size="18" /></button>
  </div>
</template>

<style scoped>
.selector { display: grid; grid-template-columns: 48px 1fr 48px; border: 1.5px solid var(--borde-fuerte); border-radius: var(--radio-sm); overflow: hidden; background: var(--blanco); height: 50px; }
.selector:focus-within { border-color: var(--verde-700); }
.selector button { border: 0; background: var(--verde-50); color: var(--verde-900); cursor: pointer; display: grid; place-items: center; }
.selector button:hover:not(:disabled) { background: var(--verde-100); }
.selector button:disabled { color: var(--texto-3); cursor: not-allowed; }
.selector input { border: 0; text-align: center; font-size: 18px; font-weight: 700; width: 100%; outline: 0; -moz-appearance: textfield; }
.selector input::-webkit-outer-spin-button, .selector input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.selector--off { opacity: .6; }
</style>
