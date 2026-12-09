<script setup>
/**
 * Pantalla "Solicitud enviada" y seguimiento de su estado (HU04 y HU05).
 * - Confirma al consumidor que la solicitud se envió y queda "pendiente".
 * - El estado se actualiza solo cuando el productor responde (aunque sea en otra pestaña).
 * - Si es aceptada, muestra el contacto del productor y un botón de WhatsApp.
 */
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CircleCheck, Clock, CircleX, MessageCircle, Phone, MapPin, ClipboardList, Store, Inbox, X } from 'lucide-vue-next'
import InsigniaEstado from '../../components/InsigniaEstado.vue'
import ModalBase from '../../components/ModalBase.vue'
import { solicitudPorId, productorDeSolicitud, marcarRespuestasVistas, cancelarSolicitud } from '../../stores/solicitudes.js'
import { avisar } from '../../stores/avisos.js'
import { pesos, cantidadConUnidad, fechaHora, enlaceWhatsApp } from '../../utils/formato.js'

const props = defineProps({
  /** Id de la solicitud (de la URL). */
  id: { type: String, required: true }
})
const route = useRoute()

/** Solicitud consultada. */
const solicitud = computed(() => solicitudPorId(props.id))
/** Productor que recibió la solicitud. */
const productor = computed(() => (solicitud.value ? productorDeSolicitud(solicitud.value) : null))
/** true si se acaba de enviar (viene del formulario de compra). */
const recienEnviada = computed(() => route.query.nueva === '1' && solicitud.value?.estado === 'pendiente')

/** Pasos de la línea de tiempo según el estado. */
const pasos = computed(() => {
  const s = solicitud.value
  if (!s) return []
  const respuesta = {
    pendiente: { titulo: 'Esperando respuesta del productor', texto: 'Te avisaremos aquí cuando acepte o rechace tu solicitud.', icono: Clock, estado: 'actual' },
    aceptada: { titulo: 'Solicitud aceptada', texto: `${fechaHora(s.respondidaEn)} · Escríbele al productor para acordar entrega y pago.`, icono: CircleCheck, estado: 'hecho' },
    rechazada: { titulo: 'Solicitud rechazada', texto: `${fechaHora(s.respondidaEn)} · Motivo: ${s.motivoRechazo || 'no indicado'}.`, icono: CircleX, estado: 'rechazado' },
    cancelada: { titulo: 'Solicitud cancelada', texto: `${fechaHora(s.respondidaEn)} · La cancelaste tú.`, icono: CircleX, estado: 'cancelado' }
  }[s.estado]
  return [{ titulo: 'Solicitud enviada', texto: fechaHora(s.creadaEn), icono: CircleCheck, estado: 'hecho' }, respuesta]
})

/** Mensaje de WhatsApp para el productor. */
const mensaje = computed(() =>
  solicitud.value ? `Hola, soy ${solicitud.value.consumidor.nombre}. Me aceptaste la solicitud ${solicitud.value.codigo} en AgriMarket (${cantidadConUnidad(solicitud.value.cantidad, solicitud.value.producto.unidad)} de ${solicitud.value.producto.nombre}). ¿Cómo coordinamos la entrega?` : ''
)

/** true mientras se muestra la confirmación de cancelación. */
const cancelando = ref(false)

/** Cancela la solicitud pendiente y libera las unidades reservadas. */
function confirmarCancelacion() {
  try {
    cancelarSolicitud(solicitud.value.id)
    avisar('info', `Cancelaste la solicitud ${solicitud.value.codigo}.`)
  } catch (e) {
    avisar('error', e.message)
  }
  cancelando.value = false
}

// El consumidor ya vio el estado actual: se apaga el contador del encabezado
onMounted(marcarRespuestasVistas)
watch(() => solicitud.value?.estado, marcarRespuestasVistas)
</script>

<template>
  <div class="contenedor estrecho">
    <div v-if="!solicitud" class="tarjeta vacio">
      <span class="vacio__icono"><Inbox :size="28" /></span>
      <h1 class="titulo-seccion">No encontramos esta solicitud</h1>
      <p>Puede que se haya hecho desde otro navegador.</p>
      <RouterLink to="/" class="btn btn--primario">Ir al catálogo</RouterLink>
    </div>

    <article v-else class="tarjeta estado">
      <div v-if="recienEnviada" class="estado__exito">
        <span class="estado__icono"><CircleCheck :size="34" /></span>
        <h1>¡Solicitud enviada!</h1>
        <p class="texto-2">{{ productor?.finca }} recibió tu pedido. Quedó <strong>pendiente</strong> hasta que el productor responda.</p>
      </div>
      <div v-else class="fila entre">
        <h1 class="titulo-seccion">Solicitud {{ solicitud.codigo }}</h1>
        <InsigniaEstado :estado="solicitud.estado" />
      </div>

      <dl class="resumen">
        <div><dt>Código</dt><dd>{{ solicitud.codigo }}</dd></div>
        <div><dt>Producto</dt><dd>{{ solicitud.producto.nombre }}</dd></div>
        <div><dt>Cantidad</dt><dd>{{ cantidadConUnidad(solicitud.cantidad, solicitud.producto.unidad) }}</dd></div>
        <div><dt>Precio</dt><dd>{{ pesos(solicitud.producto.precio) }} / {{ solicitud.producto.unidad }}</dd></div>
        <div class="resumen__total"><dt>Total estimado</dt><dd>{{ pesos(solicitud.total) }}</dd></div>
      </dl>

      <ol class="linea">
        <li v-for="paso in pasos" :key="paso.titulo" :class="`linea__paso--${paso.estado}`">
          <span class="linea__icono"><component :is="paso.icono" :size="18" /></span>
          <div><strong>{{ paso.titulo }}</strong><p>{{ paso.texto }}</p></div>
        </li>
      </ol>

      <div v-if="solicitud.estado === 'aceptada' && productor" class="contacto">
        <p class="etiqueta-seccion">CONTACTO DEL PRODUCTOR</p>
        <h2>{{ productor.finca }}</h2>
        <p class="texto-2"><MapPin :size="15" /> {{ productor.municipio }}, {{ productor.departamento }} · {{ productor.nombre }}</p>
        <div class="contacto__acciones">
          <a class="btn btn--primario" :href="enlaceWhatsApp(productor.celular, mensaje)" target="_blank" rel="noopener"><MessageCircle :size="18" /> Escribir por WhatsApp</a>
          <a class="btn btn--secundario" :href="`tel:${productor.celular}`"><Phone :size="18" /> Llamar</a>
        </div>
      </div>

      <button v-if="solicitud.estado === 'pendiente'" class="btn btn--peligro" @click="cancelando = true"><X :size="18" /> Cancelar solicitud</button>

      <div class="acciones">
        <RouterLink to="/mis-solicitudes" class="btn btn--secundario"><ClipboardList :size="18" /> Ver mis solicitudes</RouterLink>
        <RouterLink to="/" class="btn btn--suave"><Store :size="18" /> Seguir comprando</RouterLink>
      </div>

      <ModalBase v-if="cancelando" titulo="Cancelar solicitud" @cerrar="cancelando = false">
        <h2 class="modal-titulo">¿Cancelar esta solicitud?</h2>
        <p class="texto-2">{{ productor?.finca }} verá que cancelaste tu pedido de {{ solicitud.producto.nombre }}. Esta acción no se puede deshacer.</p>
        <div class="modal-acciones">
          <button class="btn btn--secundario" @click="cancelando = false">Volver</button>
          <button class="btn btn--peligro" @click="confirmarCancelacion">Cancelar solicitud</button>
        </div>
      </ModalBase>
    </article>
  </div>
</template>

<style scoped>
.estrecho { max-width: 640px; padding-top: 32px; }
.estado { padding: clamp(20px, 4vw, 32px); display: flex; flex-direction: column; gap: 20px; }
.estado__exito { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.estado__exito h1 { font-size: 28px; font-weight: 800; letter-spacing: -.02em; }
.estado__icono { width: 68px; height: 68px; border-radius: 50%; background: var(--verde-100); color: var(--verde-700); display: grid; place-items: center; animation: aparecer .4s ease; }
@keyframes aparecer { from { transform: scale(.5); opacity: 0; } }
.resumen { margin: 0; background: var(--crema); border-radius: var(--radio); padding: 6px 18px; }
.resumen div { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--borde); }
.resumen div:last-child { border-bottom: 0; }
.resumen dt { color: var(--texto-2); }
.resumen dd { margin: 0; font-weight: 700; text-align: right; }
.resumen__total dd { font-size: 19px; color: var(--verde-700); }
.linea { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.linea li { display: flex; gap: 12px; }
.linea p { color: var(--texto-2); font-size: 14.5px; }
.linea__icono { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--gris-suave); color: var(--texto-2); }
.linea__paso--hecho .linea__icono { background: var(--verde-100); color: var(--verde-700); }
.linea__paso--actual .linea__icono { background: var(--amarillo); color: var(--amarillo-texto); }
.linea__paso--rechazado .linea__icono { background: var(--rojo-suave); color: var(--rojo); }
.contacto { border: 1px solid var(--verde-200); background: var(--verde-50); border-radius: var(--radio); padding: 18px; display: flex; flex-direction: column; gap: 6px; }
.contacto h2 { font-size: 20px; font-weight: 800; }
.contacto p:not(.etiqueta-seccion) { display: flex; align-items: center; gap: 6px; }
.contacto__acciones { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 8px; }
.acciones { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.modal-titulo { font-size: 21px; font-weight: 800; margin-bottom: 6px; padding-right: 40px; }
.modal-acciones { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
@media (max-width: 520px) { .acciones { grid-template-columns: 1fr; } }
@media (max-width: 420px) { .modal-acciones { grid-template-columns: 1fr; } }
</style>
