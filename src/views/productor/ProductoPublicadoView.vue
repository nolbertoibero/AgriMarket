<script setup>
/**
 * Pantalla "Producto publicado" (faltaba en el prototipo según las pruebas en Maze).
 * Confirma que la publicación ya aparece en el catálogo (HU02).
 */
import { computed } from 'vue'
import { CircleCheck, Store, Plus, LayoutDashboard } from 'lucide-vue-next'
import TarjetaProducto from '../../components/TarjetaProducto.vue'
import { productoPorId } from '../../stores/productos.js'

const props = defineProps({
  /** Id del producto recién publicado. */
  id: { type: String, required: true }
})

/** Producto publicado. */
const producto = computed(() => productoPorId(props.id))
</script>

<template>
  <div class="contenedor publicado">
    <div class="tarjeta caja">
      <span class="icono"><CircleCheck :size="34" /></span>
      <h1>¡Tu producto ya está en el catálogo!</h1>
      <p class="texto-2">Los clientes ya pueden encontrarlo y enviarte solicitudes. Te avisaremos con la campana cuando llegue una.</p>
      <div v-if="producto" class="tarjeta-previa"><TarjetaProducto :producto="producto" /></div>
      <div class="acciones">
        <RouterLink :to="{ name: 'catalogo' }" class="btn btn--secundario"><Store :size="18" /> Ver el catálogo</RouterLink>
        <RouterLink to="/panel/producto/nuevo" class="btn btn--suave"><Plus :size="18" /> Publicar otro</RouterLink>
        <RouterLink to="/panel" class="btn btn--primario"><LayoutDashboard :size="18" /> Ir a mi panel</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.publicado { padding-top: 40px; display: grid; place-items: center; }
.caja { width: min(620px, 100%); padding: clamp(22px, 4vw, 36px); text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.icono { width: 68px; height: 68px; border-radius: 50%; background: var(--verde-100); color: var(--verde-700); display: grid; place-items: center; animation: aparecer .4s ease; }
@keyframes aparecer { from { transform: scale(.5); opacity: 0; } }
h1 { font-size: 26px; font-weight: 800; letter-spacing: -.02em; }
.tarjeta-previa { width: min(300px, 100%); text-align: left; margin: 8px 0; }
.acciones { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
</style>
