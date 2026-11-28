<script setup>
/**
 * HU01 – Registro del productor, en DOS PASOS con barra de progreso (hallazgo H9).
 *   Paso 1: nombre, correo y contraseña (con "ver contraseña").
 *   Paso 2: finca, ubicación (departamento + municipio), tipo de producción y celular.
 * Criterios: valida que el correo no esté registrado, muestra errores específicos por campo,
 * confirma el registro y redirige automáticamente al panel.
 */
import { computed, nextTick, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, Check } from 'lucide-vue-next'
import PestanasAcceso from '../../components/PestanasAcceso.vue'
import CampoContrasena from '../../components/CampoContrasena.vue'
import { DEPARTAMENTOS, TIPOS_PRODUCCION } from '../../data/catalogos.js'
import { validarPasoCuenta, validarPasoFinca, registrarProductor } from '../../stores/sesion.js'
import { avisar } from '../../stores/avisos.js'

const router = useRouter()
const paso = ref(1)
const errores = ref({})
const formulario = reactive({
  nombre: '', correo: '', contrasena: '',
  finca: '', departamento: '', municipio: '', tipoProduccion: '', celular: ''
})

/** Porcentaje de avance para la barra de progreso. */
const progreso = computed(() => (paso.value === 1 ? 50 : 100))

/**
 * Lleva el foco al primer campo con error para que el usuario lo vea de inmediato.
 */
async function enfocarPrimerError() {
  await nextTick()
  document.querySelector('.campo--error input, .campo--error select')?.focus()
}

/** Valida el paso 1 y avanza al paso 2. */
function continuar() {
  errores.value = validarPasoCuenta(formulario)
  if (Object.keys(errores.value).length) return enfocarPrimerError()
  paso.value = 2
  nextTick(() => document.getElementById('r-finca')?.focus())
}

/** Valida el paso 2, crea la cuenta y redirige al panel. */
function crearCuenta() {
  errores.value = validarPasoFinca(formulario)
  if (Object.keys(errores.value).length) return enfocarPrimerError()
  try {
    const productor = registrarProductor({ ...formulario })
    avisar('exito', `¡Registro exitoso! Bienvenido, ${productor.nombre.split(' ')[0]}.`, 5000)
    router.push({ path: '/panel', query: { bienvenida: '1' } })
  } catch (e) {
    errores.value = e.errores ?? {}
    // Si el error está en un campo del paso 1 (p. ej. el correo se registró en otra pestaña), se vuelve a ese paso
    if (['nombre', 'correo', 'contrasena'].some((c) => errores.value[c])) paso.value = 1
    avisar('error', e.message)
  }
}

/**
 * Borra el error de un campo cuando el usuario empieza a corregirlo.
 * @param {string} campo Nombre del campo.
 */
function limpiar(campo) {
  if (errores.value[campo]) {
    const copia = { ...errores.value }
    delete copia[campo]
    errores.value = copia
  }
}
</script>

<template>
  <div class="contenedor acceso">
    <div class="tarjeta acceso__caja">
      <PestanasAcceso activa="registro" />
      <h1>Crea tu cuenta de productor</h1>
      <p class="texto-2 subtitulo">Empieza a vender directamente a nuevos clientes.</p>

      <div class="progreso" role="progressbar" :aria-valuenow="progreso" aria-valuemin="0" aria-valuemax="100" :aria-label="`Paso ${paso} de 2`">
        <div class="progreso__pasos">
          <span :class="{ hecho: paso > 1, actual: paso === 1 }"><i><Check v-if="paso > 1" :size="13" /><template v-else>1</template></i> Tu cuenta</span>
          <span :class="{ actual: paso === 2 }"><i>2</i> Tu finca</span>
        </div>
        <div class="progreso__barra"><span :style="{ width: `${progreso}%` }" /></div>
      </div>

      <!-- Paso 1 -->
      <form v-if="paso === 1" class="pila" novalidate @submit.prevent="continuar">
        <div class="campo" :class="{ 'campo--error': errores.nombre }">
          <label for="r-nombre">Nombre</label>
          <input id="r-nombre" v-model="formulario.nombre" class="entrada" autocomplete="name" placeholder="Ej.: Juan Pérez" @input="limpiar('nombre')" />
          <span v-if="errores.nombre" class="campo__error">{{ errores.nombre }}</span>
        </div>
        <div class="campo" :class="{ 'campo--error': errores.correo }">
          <label for="r-correo">Correo</label>
          <input id="r-correo" v-model="formulario.correo" class="entrada" type="email" autocomplete="email" placeholder="nombre@correo.com" @input="limpiar('correo')" />
          <span v-if="errores.correo" class="campo__error">{{ errores.correo }}</span>
        </div>
        <div class="campo" :class="{ 'campo--error': errores.contrasena }">
          <label for="r-clave">Contraseña</label>
          <CampoContrasena id="r-clave" v-model="formulario.contrasena" autocompletar="new-password" @update:model-value="limpiar('contrasena')" />
          <span v-if="errores.contrasena" class="campo__error">{{ errores.contrasena }}</span>
          <span v-else class="campo__ayuda">Mínimo 6 caracteres e incluye un número.</span>
        </div>
        <button type="submit" class="btn btn--primario btn--bloque">Continuar <ArrowRight :size="18" /></button>
      </form>

      <!-- Paso 2 -->
      <form v-else class="pila" novalidate @submit.prevent="crearCuenta">
        <div class="campo" :class="{ 'campo--error': errores.finca }">
          <label for="r-finca">Nombre de tu finca o negocio</label>
          <input id="r-finca" v-model="formulario.finca" class="entrada" placeholder="Ej.: Finca La Esperanza" @input="limpiar('finca')" />
          <span v-if="errores.finca" class="campo__error">{{ errores.finca }}</span>
        </div>
        <div class="grid-2">
          <div class="campo" :class="{ 'campo--error': errores.departamento }">
            <label for="r-depto">Departamento</label>
            <select id="r-depto" v-model="formulario.departamento" class="entrada" @change="limpiar('departamento')">
              <option value="" disabled>Elige uno</option>
              <option v-for="d in DEPARTAMENTOS" :key="d">{{ d }}</option>
            </select>
            <span v-if="errores.departamento" class="campo__error">{{ errores.departamento }}</span>
          </div>
          <div class="campo" :class="{ 'campo--error': errores.municipio }">
            <label for="r-municipio">Municipio o vereda</label>
            <input id="r-municipio" v-model="formulario.municipio" class="entrada" placeholder="Ej.: Ventaquemada" @input="limpiar('municipio')" />
            <span v-if="errores.municipio" class="campo__error">{{ errores.municipio }}</span>
          </div>
        </div>
        <div class="campo" :class="{ 'campo--error': errores.tipoProduccion }">
          <label for="r-tipo">Tipo de producción</label>
          <select id="r-tipo" v-model="formulario.tipoProduccion" class="entrada" @change="limpiar('tipoProduccion')">
            <option value="" disabled>Elige uno</option>
            <option v-for="t in TIPOS_PRODUCCION" :key="t">{{ t }}</option>
          </select>
          <span v-if="errores.tipoProduccion" class="campo__error">{{ errores.tipoProduccion }}</span>
        </div>
        <div class="campo" :class="{ 'campo--error': errores.celular }">
          <label for="r-celular">Celular (WhatsApp)</label>
          <input id="r-celular" v-model="formulario.celular" class="entrada" type="tel" inputmode="tel" autocomplete="tel" placeholder="310 885 4796" @input="limpiar('celular')" />
          <span v-if="errores.celular" class="campo__error">{{ errores.celular }}</span>
          <span v-else class="campo__ayuda">Los clientes te escribirán a este número cuando aceptes sus pedidos.</span>
        </div>
        <div class="acciones">
          <button type="button" class="btn btn--secundario" @click="paso = 1"><ArrowLeft :size="18" /> Atrás</button>
          <button type="submit" class="btn btn--primario">Crear cuenta</button>
        </div>
      </form>

      <p class="texto-2 texto-sm pie">¿Ya tienes cuenta? <RouterLink to="/ingresar">Ingresa aquí</RouterLink></p>
    </div>
  </div>
</template>

<style scoped>
.acceso { padding: 40px 0; display: grid; place-items: center; }
.acceso__caja { width: min(520px, 100%); padding: clamp(22px, 4vw, 34px); }
h1 { font-size: 28px; font-weight: 800; letter-spacing: -.02em; }
.subtitulo { margin: 4px 0 20px; }
.progreso { margin-bottom: 22px; }
.progreso__pasos { display: flex; justify-content: space-between; font-size: 14px; font-weight: 700; color: var(--texto-3); margin-bottom: 8px; }
.progreso__pasos span { display: flex; align-items: center; gap: 8px; }
.progreso__pasos i { font-style: normal; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--gris-suave); font-size: 12.5px; }
.progreso__pasos .actual { color: var(--texto); }
.progreso__pasos .actual i, .progreso__pasos .hecho i { background: var(--verde-700); color: #fff; }
.progreso__pasos .hecho { color: var(--verde-700); }
.progreso__barra { height: 6px; background: var(--gris-suave); border-radius: 99px; overflow: hidden; }
.progreso__barra span { display: block; height: 100%; background: var(--verde-700); border-radius: inherit; transition: width .3s ease; }
.acciones { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; }
.pie { text-align: center; margin-top: 18px; }
</style>
