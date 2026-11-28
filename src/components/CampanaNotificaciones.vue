<script setup>
/**
 * HU05 – Campana de notificaciones del productor.
 * Muestra el número de solicitudes nuevas sin leer y, al abrirla, el detalle de cada una
 * (producto, cantidad y contacto del consumidor) con acceso directo al panel.
 */
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Bell } from 'lucide-vue-next'
import { productorActual } from '../stores/sesion.js'
import { usarNotificaciones, marcarLeidas } from '../stores/notificaciones.js'
import { avisar } from '../stores/avisos.js'
import { haceCuanto } from '../utils/formato.js'

const abierta = ref(false)
const zona = ref(null)
const notificaciones = usarNotificaciones(() => productorActual.value?.id ?? null)

/** Cantidad de notificaciones sin leer. */
const sinLeer = computed(() => notificaciones.value.filter((n) => !n.leida).length)

/** Abre/cierra el panel y marca todo como leído al abrir. */
function alternar() {
  abierta.value = !abierta.value
  if (abierta.value && sinLeer.value) marcarLeidas(productorActual.value.id)
}

/**
 * Cierra el panel al hacer clic fuera.
 * @param {MouseEvent} evento Clic.
 */
function clicFuera(evento) {
  if (zona.value && !zona.value.contains(evento.target)) abierta.value = false
}

// Si llega una solicitud nueva (por ejemplo desde otra pestaña), se avisa con un mensaje emergente
watch(
  () => notificaciones.value[0]?.id,
  (nuevo, anterior) => {
    if (nuevo && anterior && nuevo !== anterior && !notificaciones.value[0].leida) avisar('info', notificaciones.value[0].titulo)
  }
)

onMounted(() => document.addEventListener('click', clicFuera))
onBeforeUnmount(() => document.removeEventListener('click', clicFuera))
</script>

<template>
  <div ref="zona" class="campana">
    <button class="btn-icono" :aria-label="`Notificaciones: ${sinLeer} sin leer`" :aria-expanded="abierta" @click="alternar">
      <Bell :size="19" />
      <span v-if="sinLeer" class="campana__numero">{{ sinLeer }}</span>
    </button>
    <div v-if="abierta" class="campana__panel">
      <p class="campana__titulo">Notificaciones</p>
      <p v-if="!notificaciones.length" class="campana__vacio">Cuando un cliente te envíe una solicitud, aparecerá aquí.</p>
      <ul v-else>
        <li v-for="n in notificaciones.slice(0, 8)" :key="n.id">
          <RouterLink :to="{ path: '/panel', hash: '#solicitudes' }" @click="abierta = false">
            <strong>{{ n.titulo }}</strong>
            <span>{{ n.mensaje }}</span>
            <small>{{ haceCuanto(n.fecha) }}</small>
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.campana { position: relative; }
.btn-icono { position: relative; }
.campana__numero { position: absolute; top: -3px; right: -3px; min-width: 19px; height: 19px; padding: 0 5px; border-radius: 99px; background: var(--rojo); color: #fff; font-size: 11.5px; font-weight: 800; display: grid; place-items: center; }
.campana__panel { position: absolute; right: 0; top: calc(100% + 8px); width: 340px; max-height: 440px; overflow: auto; background: var(--blanco); border: 1px solid var(--borde); border-radius: var(--radio); box-shadow: var(--sombra-alta); z-index: 50; }
.campana__titulo { padding: 14px 16px 8px; font-weight: 800; }
.campana__vacio { padding: 0 16px 16px; color: var(--texto-2); font-size: 14px; }
ul { list-style: none; margin: 0; padding: 0; }
li a { display: flex; flex-direction: column; gap: 2px; padding: 12px 16px; border-top: 1px solid var(--borde); text-decoration: none; color: var(--texto); font-size: 14px; }
li a:hover { background: var(--verde-50); }
li span { color: var(--texto-2); }
li small { color: var(--texto-3); font-size: 12.5px; }
@media (max-width: 480px) { .campana__panel { position: fixed; left: 12px; right: 12px; top: 120px; width: auto; } }
</style>
