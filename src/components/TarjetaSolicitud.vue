
<script setup>
/**
 * Tarjeta de una solicitud recibida en el panel del productor (HU05).
 * Muestra producto, cantidad, total y contacto del consumidor.
 */
import { computed, ref } from 'vue'
import { Phone, MessageCircle, Check, X, Clock } from 'lucide-vue-next'

import InsigniaEstado from './InsigniaEstado.vue'
import ModalBase from './ModalBase.vue'

import {
  aceptarSolicitud,
  rechazarSolicitud,
  MOTIVOS_RECHAZO,
  stockDisponibleParaAceptar
} from '../stores/solicitudes.js'

import { avisar } from '../stores/avisos.js'

import {
  pesos,
  cantidadConUnidad,
  haceCuanto,
  enlaceWhatsApp
} from '../utils/formato.js'

const props = defineProps({
  solicitud: { type: Object, required: true },
  productorId: { type: String, required: true }
})

const rechazando = ref(false)
const motivo = ref(MOTIVOS_RECHAZO[0])

/**
 * Cantidad de inventario disponible para aceptar
 * esta solicitud, descontando las reservas de otras.
 */
const inventario = computed(() =>
  stockDisponibleParaAceptar(props.solicitud.id)
)

/**
 * Indica si el inventario disponible no alcanza
 * para aceptar la solicitud.
 */
const sinInventario = computed(() =>
  props.solicitud.estado === 'pendiente' &&
  inventario.value < Number(props.solicitud.cantidad)
)

/** Mensaje prellenado para contactar al cliente por WhatsApp. */
const mensajeWhatsApp = computed(
  () => `Hola ${props.solicitud.consumidor.nombre}, soy el productor de AgriMarket. Te escribo por tu solicitud ${props.solicitud.codigo} de ${cantidadConUnidad(props.solicitud.cantidad, props.solicitud.producto.unidad)} de ${props.solicitud.producto.nombre}.`
)

/** Acepta la solicitud y descuenta el inventario. */
function aceptar() {
  try {
    aceptarSolicitud(props.solicitud.id, props.productorId)

    avisar(
      'exito',
      `Aceptaste la solicitud de ${props.solicitud.consumidor.nombre}. Coordina la entrega por WhatsApp.`
    )
  } catch (e) {
    avisar('error', e.message)
  }
}

/** Confirma el rechazo con el motivo elegido. */
function confirmarRechazo() {
  try {
    rechazarSolicitud(
      props.solicitud.id,
      props.productorId,
      motivo.value
    )

    avisar(
      'info',
      `Rechazaste la solicitud ${props.solicitud.codigo}.`
    )

    rechazando.value = false
  } catch (e) {
    avisar('error', e.message)
  }
}
</script>

<template>
  <article
    class="solicitud"
    :class="{ 'solicitud--pendiente': solicitud.estado === 'pendiente' }"
  >
    <div class="fila entre solicitud__cabecera">
      <div>
        <h3>{{ solicitud.producto.nombre }}</h3>
        <p class="solicitud__cantidad">
          {{ cantidadConUnidad(solicitud.cantidad, solicitud.producto.unidad) }}
          · {{ pesos(solicitud.total) }}
        </p>
      </div>

      <InsigniaEstado :estado="solicitud.estado" />
    </div>

    <dl class="solicitud__cliente">
      <div>
        <dt>Cliente</dt>
        <dd>{{ solicitud.consumidor.nombre }}</dd>
      </div>

      <div>
        <dt>Contacto</dt>
        <dd>
          <a :href="`tel:${solicitud.consumidor.celular}`">
            <Phone :size="14" />
            {{ solicitud.consumidor.celular }}
          </a>
        </dd>
      </div>

      <div v-if="solicitud.nota" class="solicitud__nota">
        <dt>Nota</dt>
        <dd>{{ solicitud.nota }}</dd>
      </div>
    </dl>

    <p class="solicitud__meta">
      <Clock :size="13" />
      {{ solicitud.codigo }} · recibida {{ haceCuanto(solicitud.creadaEn) }}
    </p>

    <p
      v-if="solicitud.estado === 'rechazada' && solicitud.motivoRechazo"
      class="solicitud__meta"
    >
      Motivo: {{ solicitud.motivoRechazo }}
    </p>

    <p
      v-if="sinInventario"
      class="alerta alerta--aviso texto-sm"
    >
      Solo tienes {{ inventario }} unidades disponibles para esta solicitud.
      Actualiza la cantidad del producto o rechaza la solicitud.
    </p>

    <div
      v-if="solicitud.estado === 'pendiente'"
      class="solicitud__acciones"
    >
      <button
        class="btn btn--primario"
        :disabled="sinInventario"
        @click="aceptar"
      >
        <Check :size="18" />
        Aceptar
      </button>

      <button
        class="btn btn--peligro"
        @click="rechazando = true"
      >
        <X :size="18" />
        Rechazar
      </button>
    </div>

    <a
      v-else-if="solicitud.estado === 'aceptada'"
      class="btn btn--suave btn--sm"
      :href="enlaceWhatsApp(solicitud.consumidor.celular, mensajeWhatsApp)"
      target="_blank"
      rel="noopener"
    >
      <MessageCircle :size="16" />
      Escribir por WhatsApp
    </a>

    <ModalBase
      v-if="rechazando"
      titulo="Rechazar solicitud"
      @cerrar="rechazando = false"
    >
      <h2 class="modal-titulo">¿Rechazar esta solicitud?</h2>

      <p class="texto-2">
        {{ solicitud.consumidor.nombre }} verá que su solicitud fue rechazada y el motivo.
      </p>

      <div class="campo modal-campo">
        <label for="motivo-rechazo">Motivo</label>

        <select
          id="motivo-rechazo"
          v-model="motivo"
          class="entrada"
        >
          <option v-for="m in MOTIVOS_RECHAZO" :key="m">
            {{ m }}
          </option>
        </select>
      </div>

      <div class="modal-acciones">
        <button
          class="btn btn--secundario"
          @click="rechazando = false"
        >
          Volver
        </button>

        <button
          class="btn btn--peligro"
          @click="confirmarRechazo"
        >
          Rechazar solicitud
        </button>
      </div>
    </ModalBase>
  </article>
</template>

<style scoped>
.solicitud {
  border: 1px solid var(--borde);
  border-radius: var(--radio);
  padding: 16px;
  background: var(--blanco);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.solicitud--pendiente {
  border-color: #ecd98a;
  box-shadow: inset 4px 0 0 #e2c34a;
}

.solicitud__cabecera {
  align-items: flex-start;
}

.solicitud h3 {
  font-size: 17px;
  font-weight: 800;
}

.solicitud__cantidad {
  color: var(--verde-700);
  font-weight: 700;
  font-size: 14.5px;
}

.solicitud__cliente {
  margin: 0;
  background: var(--gris-suave);
  border-radius: var(--radio-sm);
  padding: 12px 14px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 16px;
  font-size: 14.5px;
}

.solicitud__cliente dt {
  font-size: 12px;
  color: var(--texto-3);
  font-weight: 700;
}

.solicitud__cliente dd {
  margin: 0;
  font-weight: 700;
}

.solicitud__cliente a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--texto);
}

.solicitud__nota {
  grid-column: 1 / -1;
}

.solicitud__meta {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: var(--texto-3);
}

.solicitud__acciones {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.modal-titulo {
  font-size: 21px;
  font-weight: 800;
  margin-bottom: 6px;
  padding-right: 40px;
}

.modal-campo {
  margin: 18px 0;
}

.modal-acciones {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

@media (max-width: 420px) {
  .solicitud__cliente,
  .modal-acciones {
    grid-template-columns: 1fr;
  }
}
</style>
