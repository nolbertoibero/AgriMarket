<script setup>
/**
 * Ingreso del productor (prototipo: "Bienvenido de nuevo").
 */
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CircleAlert, Info } from 'lucide-vue-next'
import PestanasAcceso from '../../components/PestanasAcceso.vue'
import CampoContrasena from '../../components/CampoContrasena.vue'
import { iniciarSesion } from '../../stores/sesion.js'
import { avisar } from '../../stores/avisos.js'

const route = useRoute()
const router = useRouter()
const correo = ref('')
const contrasena = ref('')
const error = ref('')

/** Valida las credenciales y entra al panel (o a la página que se intentaba abrir). */
function ingresar() {
  error.value = ''
  try {
    const productor = iniciarSesion(correo.value, contrasena.value)
    avisar('exito', `¡Hola, ${productor.nombre.split(' ')[0]}! Bienvenido a tu panel.`)
    router.push(route.query.volver ?? '/panel')
  } catch (e) {
    error.value = e.message
  }
}

/** Llena el formulario con la cuenta de demostración. */
function usarDemo() {
  correo.value = 'productor@demo.com'
  contrasena.value = 'demo123'
}
</script>

<template>
  <div class="contenedor acceso">
    <div class="tarjeta acceso__caja">
      <PestanasAcceso activa="ingresar" />
      <h1>Bienvenido de nuevo</h1>
      <p class="texto-2 subtitulo">Accede para administrar tus productos y pedidos.</p>

      <form class="pila" novalidate @submit.prevent="ingresar">
        <div class="campo">
          <label for="i-correo">Correo</label>
          <input id="i-correo" v-model="correo" class="entrada" type="email" autocomplete="email" placeholder="productor@correo.com" />
        </div>
        <div class="campo">
          <label for="i-clave">Contraseña</label>
          <CampoContrasena id="i-clave" v-model="contrasena" />
        </div>
        <p v-if="error" class="alerta alerta--error" role="alert"><CircleAlert :size="18" /> {{ error }}</p>
        <button type="submit" class="btn btn--primario btn--bloque">Ingresar</button>
      </form>

      <p class="texto-2 texto-sm pie">¿Aún no vendes en AgriMarket? <RouterLink to="/registro">Crea tu cuenta gratis</RouterLink></p>

      <div class="alerta alerta--info demo">
        <Info :size="18" />
        <div>
          <strong>Cuenta de prueba:</strong> productor@demo.com · demo123
          <button type="button" class="enlace" @click="usarDemo">Usar esta cuenta</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.acceso { padding: 40px 0; display: grid; place-items: center; }
.acceso__caja { width: min(480px, 100%); padding: clamp(22px, 4vw, 34px); }
h1 { font-size: 28px; font-weight: 800; letter-spacing: -.02em; }
.subtitulo { margin: 4px 0 22px; }
.pie { text-align: center; margin-top: 18px; }
.demo { margin-top: 18px; }
.enlace { display: block; margin-top: 4px; background: none; border: 0; padding: 0; color: var(--verde-700); font-weight: 700; text-decoration: underline; cursor: pointer; }
</style>
