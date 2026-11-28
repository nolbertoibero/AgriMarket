<script setup>
/**
 * Encabezado del sitio.
 * Hallazgo H8 (Maze): se eliminó el selector "Vista Consumidor / Vista Productor" y el botón
 * "Ingresar" se reemplazó por "Soy productor", con las opciones Ingresar y Crear cuenta.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { Store, ClipboardList, Tractor, ChevronDown, LogIn, UserPlus, LayoutDashboard, LogOut } from 'lucide-vue-next'
import LogoMarca from './LogoMarca.vue'
import CampanaNotificaciones from './CampanaNotificaciones.vue'
import { productorActual, cerrarSesion } from '../stores/sesion.js'
import { respuestasSinVer } from '../stores/solicitudes.js'
import { avisar } from '../stores/avisos.js'

const router = useRouter()
const menuAbierto = ref(false)
const zonaMenu = ref(null)

/** Abre o cierra el menú desplegable "Soy productor" / menú del productor. */
function alternarMenu() {
  menuAbierto.value = !menuAbierto.value
}

/**
 * Cierra el menú si se hace clic fuera de él.
 * @param {MouseEvent} evento Clic en la página.
 */
function clicFuera(evento) {
  if (zonaMenu.value && !zonaMenu.value.contains(evento.target)) menuAbierto.value = false
}

/** Cierra la sesión del productor y vuelve al catálogo. */
function salir() {
  menuAbierto.value = false
  cerrarSesion()
  avisar('info', 'Cerraste sesión. ¡Hasta pronto!')
  router.push({ name: 'catalogo' })
}

onMounted(() => document.addEventListener('click', clicFuera))
onBeforeUnmount(() => document.removeEventListener('click', clicFuera))
</script>

<template>
  <header class="encabezado">
    <div class="contenedor encabezado__fila">
      <RouterLink to="/" class="encabezado__logo" aria-label="AgriMarket, ir al catálogo"><LogoMarca /></RouterLink>

      <nav class="encabezado__nav" aria-label="Principal">
        <RouterLink to="/" class="enlace" exact-active-class="enlace--activo"><Store :size="18" /><span>Catálogo</span></RouterLink>
        <RouterLink to="/mis-solicitudes" class="enlace" active-class="enlace--activo">
          <ClipboardList :size="18" /><span>Mis solicitudes</span>
          <span v-if="respuestasSinVer" class="contador" :aria-label="`${respuestasSinVer} respuestas nuevas`">{{ respuestasSinVer }}</span>
        </RouterLink>
      </nav>

      <div class="encabezado__acciones">
        <CampanaNotificaciones v-if="productorActual" />

        <div ref="zonaMenu" class="menu">
          <button class="btn btn--secundario btn--sm menu__boton" :aria-expanded="menuAbierto" aria-haspopup="true" @click="alternarMenu">
            <Tractor :size="18" />
            <span class="menu__nombre">{{ productorActual ? productorActual.finca : 'Soy productor' }}</span>
            <ChevronDown :size="16" />
          </button>
          <div v-if="menuAbierto" class="menu__lista" role="menu" @click="menuAbierto = false">
            <template v-if="productorActual">
              <p class="menu__saludo">Hola, {{ productorActual.nombre.split(' ')[0] }}</p>
              <RouterLink to="/panel" role="menuitem"><LayoutDashboard :size="17" /> Mi panel</RouterLink>
              <button role="menuitem" @click="salir"><LogOut :size="17" /> Cerrar sesión</button>
            </template>
            <template v-else>
              <RouterLink to="/ingresar" role="menuitem"><LogIn :size="17" /> Ingresar</RouterLink>
              <RouterLink to="/registro" role="menuitem"><UserPlus :size="17" /> Crear cuenta</RouterLink>
            </template>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.encabezado { background: var(--marfil); border-bottom: 1px solid var(--borde); position: sticky; top: 0; z-index: 40; }
.encabezado__fila { display: flex; align-items: center; gap: 20px; min-height: 70px; }
.encabezado__logo { text-decoration: none; }
.encabezado__nav { display: flex; gap: 4px; margin-left: 12px; }
.enlace { display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 99px; color: var(--texto-2); font-weight: 600; font-size: 15px; text-decoration: none; position: relative; }
.enlace:hover { background: var(--gris-suave); color: var(--texto); }
.enlace--activo, .enlace--activo:hover { background: var(--verde-100); color: var(--verde-900); }
.contador { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 99px; background: var(--rojo); color: #fff; font-size: 12px; font-weight: 800; display: grid; place-items: center; }
.encabezado__acciones { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.menu { position: relative; }
.menu__nombre { max-width: 180px; overflow: hidden; text-overflow: ellipsis; }
.menu__lista { position: absolute; right: 0; top: calc(100% + 8px); min-width: 220px; background: var(--blanco); border: 1px solid var(--borde); border-radius: var(--radio); box-shadow: var(--sombra-alta); padding: 6px; display: flex; flex-direction: column; }
.menu__lista a, .menu__lista button { display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 8px; color: var(--texto); text-decoration: none; font-weight: 600; font-size: 15px; background: none; border: 0; cursor: pointer; text-align: left; }
.menu__lista a:hover, .menu__lista button:hover { background: var(--verde-50); color: var(--verde-900); }
.menu__saludo { padding: 8px 12px 6px; font-size: 13px; color: var(--texto-3); }
@media (max-width: 760px) {
  .encabezado__fila { gap: 8px; flex-wrap: wrap; padding: 10px 0; }
  .encabezado__nav { order: 3; width: 100%; margin: 0; justify-content: center; }
  .encabezado__logo :deep(small) { display: none; }
  .menu__nombre { max-width: 110px; }
}
</style>
