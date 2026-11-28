<script setup>
/**
 * Campo de contraseña con botón para mostrarla u ocultarla (hallazgo H9: faltaba "ver contraseña").
 */
import { ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

defineProps({
  /** Contraseña (v-model). */
  modelValue: { type: String, required: true },
  /** Id del input. */
  id: { type: String, required: true },
  /** Valor de autocomplete del navegador. */
  autocompletar: { type: String, default: 'current-password' }
})
const emit = defineEmits(['update:modelValue'])
const visible = ref(false)
</script>

<template>
  <div class="contrasena">
    <input
      :id="id"
      class="entrada"
      :type="visible ? 'text' : 'password'"
      :value="modelValue"
      :autocomplete="autocompletar"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <button type="button" :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'" :aria-pressed="visible" @click="visible = !visible">
      <EyeOff v-if="visible" :size="19" /><Eye v-else :size="19" />
    </button>
  </div>
</template>

<style scoped>
.contrasena { position: relative; }
.contrasena .entrada { padding-right: 48px; }
.contrasena button { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); width: 38px; height: 38px; border: 0; background: none; color: var(--texto-2); cursor: pointer; display: grid; place-items: center; border-radius: 8px; }
.contrasena button:hover { background: var(--gris-suave); }
</style>
