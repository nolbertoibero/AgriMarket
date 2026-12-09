<script setup>
/**
 * Pie de página: lema, aviso de que los datos viven en la caché y opción para restablecerlos.
 */
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { RotateCcw } from 'lucide-vue-next'
import LogoMarca from './LogoMarca.vue'
import { cache } from '../services/CacheService.js'
import { cargarDatosDemostracion } from '../data/semilla.js'
import { avisar } from '../stores/avisos.js'

const router = useRouter()
const tamano = ref(0)
const anio = new Date().getFullYear()

// Se mide después de que las colecciones terminan de guardarse en la caché
onMounted(() => setTimeout(() => (tamano.value = cache.tamanoKB()), 300))

/** Borra la caché y vuelve a cargar los datos de demostración, previa confirmación. */
function restablecer() {
  if (!window.confirm('Se borrarán los productos, solicitudes y cuentas creadas en este navegador y se cargarán los datos de demostración. ¿Continuar?')) return
  cargarDatosDemostracion(true)
  avisar('exito', 'Datos de demostración restablecidos.')
  router.push({ name: 'catalogo' })
  setTimeout(() => (tamano.value = cache.tamanoKB()), 100)
}
</script>

<template>
  <footer class="pie">
    <div class="contenedor pie__fila">
      <div>
        <LogoMarca claro />
        <p class="pie__lema">Alimentos frescos, sin intermediarios.</p>
        <p class="pie__copy">© {{ anio }} AgriMarket</p>
      </div>
      <div class="pie__datos">
        <p>Prototipo funcional · Los datos se guardan en la caché de este navegador ({{ tamano }} KB).</p>
        <button class="pie__boton" @click="restablecer"><RotateCcw :size="15" /> Restablecer datos de demostración</button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.pie { background: var(--verde-950); color: rgba(255,255,255,.8); padding: 32px 0; font-size: 14px; }
.pie__fila { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; align-items: flex-end; }
.pie__lema { margin-top: 10px; }
.pie__copy { margin-top: 4px; font-size: 12.5px; opacity: .7; }
.pie__datos { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.pie__boton { display: inline-flex; align-items: center; gap: 6px; background: none; border: 1px solid rgba(255,255,255,.3); color: #fff; border-radius: 99px; padding: 7px 14px; cursor: pointer; font-size: 13.5px; font-weight: 600; transition: background .2s ease; }
.pie__boton:hover { background: rgba(255,255,255,.1); }
</style>
