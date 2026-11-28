<script setup>
/**
 * Seguimiento de las solicitudes hechas desde este navegador.
 * El consumidor no tiene cuenta: AgriMarket recuerda en la caché qué solicitudes envió.
 */
import { onMounted } from 'vue'
import { ClipboardList, ChevronRight } from 'lucide-vue-next'
import InsigniaEstado from '../../components/InsigniaEstado.vue'
import { solicitudesDelConsumidor, esRespuestaNueva, marcarRespuestasVistas, productorDeSolicitud } from '../../stores/solicitudes.js'
import { pesos, cantidadConUnidad, haceCuanto } from '../../utils/formato.js'

/** Ids con respuesta nueva al entrar (se resaltan aunque luego se marquen como vistas). */
const nuevas = new Set(solicitudesDelConsumidor.value.filter((s) => esRespuestaNueva(s.id)).map((s) => s.id))

onMounted(marcarRespuestasVistas)
</script>

<template>
  <div class="contenedor estrecho">
    <p class="etiqueta-seccion">SEGUIMIENTO</p>
    <h1 class="titulo-seccion">Mis solicitudes</h1>
    <p class="texto-2 intro">Aquí ves si el productor aceptó o rechazó cada pedido que enviaste desde este dispositivo.</p>

    <ul v-if="solicitudesDelConsumidor.length" class="lista">
      <li v-for="s in solicitudesDelConsumidor" :key="s.id">
        <RouterLink :to="{ name: 'solicitud', params: { id: s.id } }" class="tarjeta item" :class="{ 'item--nueva': nuevas.has(s.id) }">
          <div class="item__texto">
            <div class="fila">
              <strong>{{ s.producto.nombre }}</strong>
              <InsigniaEstado :estado="s.estado" />
              <span v-if="nuevas.has(s.id)" class="insignia insignia--lima">Respuesta nueva</span>
            </div>
            <span class="texto-2 texto-sm">{{ cantidadConUnidad(s.cantidad, s.producto.unidad) }} · {{ pesos(s.total) }} · {{ productorDeSolicitud(s)?.finca }}</span>
            <span class="texto-3 texto-sm">{{ s.codigo }} · enviada {{ haceCuanto(s.creadaEn) }}</span>
          </div>
          <ChevronRight :size="20" class="texto-3" />
        </RouterLink>
      </li>
    </ul>

    <div v-else class="tarjeta vacio">
      <span class="vacio__icono"><ClipboardList :size="28" /></span>
      <h2>Aún no has enviado solicitudes</h2>
      <p>Busca un producto en el catálogo y pídelo directamente al productor.</p>
      <RouterLink to="/" class="btn btn--primario">Explorar el catálogo</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.estrecho { max-width: 720px; padding-top: 32px; }
.intro { margin: 4px 0 20px; }
.lista { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.item { display: flex; align-items: center; gap: 12px; padding: 16px 18px; text-decoration: none; color: inherit; }
.item:hover { border-color: var(--verde-200); }
.item--nueva { border-color: #b9dc8a; box-shadow: inset 4px 0 0 #8cc56f; }
.item__texto { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.item__texto .fila { flex-wrap: wrap; gap: 8px; }
.item__texto strong { font-size: 17px; }
</style>
