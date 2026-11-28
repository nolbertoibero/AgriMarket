<script setup>
/**
 * Botón "Tomar o subir foto" (hallazgo H5: el campo "URL de imagen" confundía a los productores).
 * En el celular abre directamente la cámara; la foto se reduce antes de guardarla para ahorrar datos.
 */
import { ref } from 'vue'
import { Camera, Trash2, LoaderCircle } from 'lucide-vue-next'
import { comprimirFoto } from '../services/imagenes.js'

defineProps({
  /** Foto actual como data URL (v-model) o null. */
  modelValue: { type: String, default: null }
})
const emit = defineEmits(['update:modelValue'])

const entrada = ref(null)
const procesando = ref(false)
const error = ref('')
const peso = ref(null)

/** Abre el selector de archivos / cámara del dispositivo. */
function abrir() {
  entrada.value.click()
}

/**
 * Procesa la foto elegida: la comprime y la devuelve al formulario.
 * @param {Event} evento Cambio del input de archivo.
 */
async function alElegir(evento) {
  const archivo = evento.target.files?.[0]
  evento.target.value = '' // permite volver a elegir el mismo archivo
  if (!archivo) return
  error.value = ''
  procesando.value = true
  try {
    const { url, kb } = await comprimirFoto(archivo)
    peso.value = kb
    emit('update:modelValue', url)
  } catch (e) {
    error.value = e.message
  } finally {
    procesando.value = false
  }
}

/** Quita la foto (el producto mostrará sus iniciales). */
function quitar() {
  peso.value = null
  emit('update:modelValue', null)
}
</script>

<template>
  <div class="foto">
    <input ref="entrada" type="file" accept="image/*" capture="environment" class="oculto-visual" tabindex="-1" @change="alElegir" />
    <div v-if="modelValue" class="foto__vista">
      <img :src="modelValue" alt="Vista previa de la foto del producto" />
      <div class="foto__acciones">
        <button type="button" class="btn btn--secundario btn--sm" @click="abrir"><Camera :size="16" /> Cambiar foto</button>
        <button type="button" class="btn btn--peligro btn--sm" @click="quitar"><Trash2 :size="16" /> Quitar</button>
      </div>
    </div>
    <button v-else type="button" class="foto__boton" :disabled="procesando" @click="abrir">
      <LoaderCircle v-if="procesando" :size="26" class="girando" />
      <Camera v-else :size="26" />
      <strong>{{ procesando ? 'Preparando foto…' : 'Tomar o subir foto' }}</strong>
      <small>Opcional. Una foto real ayuda a vender más.</small>
    </button>
    <p v-if="peso" class="campo__ayuda">Foto optimizada: {{ peso }} KB, para ahorrar datos.</p>
    <p v-if="error" class="campo__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.foto { display: flex; flex-direction: column; gap: 8px; }
.foto__boton { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 22px; border: 2px dashed var(--verde-200); border-radius: var(--radio); background: var(--verde-50); color: var(--verde-900); cursor: pointer; }
.foto__boton:hover { border-color: var(--verde-700); }
.foto__boton small { color: var(--texto-2); font-weight: 500; }
.foto__vista { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
.foto__vista img { width: 120px; height: 96px; object-fit: cover; border-radius: var(--radio-sm); border: 1px solid var(--borde); }
.foto__acciones { display: flex; gap: 8px; flex-wrap: wrap; }
.girando { animation: girar 1s linear infinite; }
@keyframes girar { to { transform: rotate(360deg); } }
</style>
