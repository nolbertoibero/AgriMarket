<script setup>
/**
 * HU03 – Catálogo con búsqueda y filtros.
 * - Búsqueda por palabra clave (nombre, descripción o finca), sin importar tildes.
 * - Filtros por categoría, ubicación (departamento del productor) y disponibilidad.
 * - Si no hay resultados muestra "No se encontraron productos".
 * - Se mide el tiempo de cada búsqueda para evidenciar el requisito de < 3 segundos.
 * Los filtros se guardan en la URL (?q=…&categoria=…) para poder compartir los resultados.
 */
import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Tag, MapPin, PackageCheck, ArrowUpDown, SearchX, Zap, X } from 'lucide-vue-next'
import TarjetaProducto from '../../components/TarjetaProducto.vue'
import { CATEGORIAS } from '../../data/catalogos.js'
import { productosDelCatalogo, estadoVisible } from '../../stores/productos.js'
import { productorPorId } from '../../stores/sesion.js'
import { normalizar } from '../../utils/formato.js'

const route = useRoute()
const router = useRouter()

/** Filtros iniciales tomados de la URL. */
const filtros = reactive({
  q: route.query.q ?? '',
  categoria: route.query.categoria ?? '',
  ubicacion: route.query.ubicacion ?? '',
  disponibilidad: route.query.disponibilidad ?? '',
  orden: route.query.orden ?? 'recientes'
})

/** Departamentos que tienen al menos un producto en el catálogo (opciones del filtro Ubicación). */
const ubicaciones = computed(() => {
  const lista = productosDelCatalogo.value.map((p) => productorPorId(p.productorId)?.departamento).filter(Boolean)
  return [...new Set(lista)].sort((a, b) => a.localeCompare(b, 'es'))
})

/**
 * Aplica búsqueda, filtros y orden. Devuelve también el tiempo que tardó (en milisegundos).
 * @returns {{lista:Object[], ms:number}}
 */
const resultado = computed(() => {
  const inicio = performance.now()
  const texto = normalizar(filtros.q)
  let lista = productosDelCatalogo.value.filter((p) => {
    const productor = productorPorId(p.productorId)
    if (texto) {
      const donde = normalizar(`${p.nombre} ${p.descripcion} ${productor?.finca ?? ''} ${productor?.municipio ?? ''}`)
      if (!texto.split(/\s+/).every((palabra) => donde.includes(palabra))) return false
    }
    if (filtros.categoria && p.categoria !== filtros.categoria) return false
    if (filtros.ubicacion && productor?.departamento !== filtros.ubicacion) return false
    if (filtros.disponibilidad === 'disponibles' && estadoVisible(p) !== 'publicado') return false
    if (filtros.disponibilidad === 'agotados' && estadoVisible(p) !== 'agotado') return false
    return true
  })
  if (filtros.orden === 'precio-asc') lista = [...lista].sort((a, b) => a.precio - b.precio)
  if (filtros.orden === 'precio-desc') lista = [...lista].sort((a, b) => b.precio - a.precio)
  // Los agotados siempre al final para no estorbar
  lista = [...lista].sort((a, b) => (estadoVisible(a) === 'agotado') - (estadoVisible(b) === 'agotado'))
  return { lista, ms: performance.now() - inicio }
})

/** true si hay algún filtro aplicado. */
const hayFiltros = computed(() => Boolean(filtros.q || filtros.categoria || filtros.ubicacion || filtros.disponibilidad))

/** Resumen de los filtros activos para mostrar sobre los resultados. */
const resumenFiltros = computed(() => {
  const partes = []
  if (filtros.q) partes.push(`“${filtros.q}”`)
  if (filtros.categoria) partes.push(CATEGORIAS.find((c) => c.id === filtros.categoria)?.nombre)
  if (filtros.ubicacion) partes.push(filtros.ubicacion)
  if (filtros.disponibilidad) partes.push(filtros.disponibilidad === 'disponibles' ? 'con stock' : 'agotados')
  return partes.join(' · ')
})

/** Quita todos los filtros. */
function limpiar() {
  Object.assign(filtros, { q: '', categoria: '', ubicacion: '', disponibilidad: '' })
}

/**
 * Atajo: filtra por una categoría desde los botones rápidos.
 * @param {string} id Id de la categoría ('' para todas).
 */
function elegirCategoria(id) {
  filtros.categoria = filtros.categoria === id ? '' : id
}

// Copia los filtros a la URL sin crear entradas nuevas en el historial
watch(filtros, () => {
  const query = Object.fromEntries(Object.entries(filtros).filter(([clave, valor]) => valor && !(clave === 'orden' && valor === 'recientes')))
  router.replace({ query })
}, { deep: true })
</script>

<template>
  <section class="hero">
    <div class="contenedor">
      <div class="hero__caja">
        <span class="insignia insignia--lima">COMPRA DIRECTA Y JUSTA</span>
        <h1>Alimentos frescos, sin intermediarios.</h1>
        <p>Conoce quién cultiva tus alimentos y apoya a productores locales con cada compra.</p>
        <ol class="hero__pasos">
          <li><strong>1</strong> Busca lo que necesitas</li>
          <li><strong>2</strong> Envía tu solicitud al productor</li>
          <li><strong>3</strong> Coordinan la entrega por WhatsApp</li>
        </ol>
      </div>
    </div>
  </section>

  <section class="contenedor catalogo" aria-labelledby="titulo-catalogo">
    <div class="fila entre catalogo__cabecera">
      <div>
        <p class="etiqueta-seccion">COSECHA DISPONIBLE</p>
        <h2 id="titulo-catalogo" class="titulo-seccion">Explora el catálogo</h2>
      </div>
      <p class="texto-2 texto-sm">{{ productosDelCatalogo.length }} productos de {{ ubicaciones.length }} departamentos</p>
    </div>

    <div class="tarjeta filtros">
      <label class="buscador">
        <span class="oculto-visual">Buscar productos</span>
        <Search :size="20" />
        <input v-model.trim="filtros.q" type="search" placeholder="Buscar papa, tomate, fríjol, café…" autocomplete="off" />
        <button v-if="filtros.q" type="button" class="buscador__limpiar" aria-label="Borrar búsqueda" @click="filtros.q = ''"><X :size="16" /></button>
      </label>
      <div class="filtros__grilla">
        <div class="campo">
          <label for="f-categoria"><Tag :size="15" /> Categoría</label>
          <select id="f-categoria" v-model="filtros.categoria" class="entrada">
            <option value="">Todas</option>
            <option v-for="c in CATEGORIAS" :key="c.id" :value="c.id">{{ c.nombre }}</option>
          </select>
        </div>
        <div class="campo">
          <label for="f-ubicacion"><MapPin :size="15" /> Ubicación</label>
          <select id="f-ubicacion" v-model="filtros.ubicacion" class="entrada">
            <option value="">Todas</option>
            <option v-for="u in ubicaciones" :key="u" :value="u">{{ u }}</option>
          </select>
        </div>
        <div class="campo">
          <label for="f-disponibilidad"><PackageCheck :size="15" /> Disponibilidad</label>
          <select id="f-disponibilidad" v-model="filtros.disponibilidad" class="entrada">
            <option value="">Todos</option>
            <option value="disponibles">Con stock</option>
            <option value="agotados">Agotados</option>
          </select>
        </div>
        <div class="campo">
          <label for="f-orden"><ArrowUpDown :size="15" /> Ordenar por</label>
          <select id="f-orden" v-model="filtros.orden" class="entrada">
            <option value="recientes">Más recientes</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
          </select>
        </div>
      </div>
      <div class="categorias" role="group" aria-label="Categorías rápidas">
        <button v-for="c in CATEGORIAS" :key="c.id" type="button" class="chip" :class="{ 'chip--activo': filtros.categoria === c.id }" :aria-pressed="filtros.categoria === c.id" @click="elegirCategoria(c.id)">{{ c.nombre }}</button>
      </div>
    </div>

    <!-- Pantalla "Resultados filtrados" (pendiente en el prototipo según las pruebas en Maze) -->
    <div class="fila entre resultados__info" aria-live="polite">
      <p>
        <strong>{{ resultado.lista.length }} {{ resultado.lista.length === 1 ? 'producto' : 'productos' }}</strong>
        <span v-if="hayFiltros" class="texto-2"> para {{ resumenFiltros }}</span>
      </p>
      <p class="texto-3 texto-sm velocidad"><Zap :size="14" /> Resultados en {{ resultado.ms < 1 ? 'menos de 1' : resultado.ms.toFixed(0) }} ms</p>
    </div>

    <div v-if="resultado.lista.length" class="grilla">
      <TarjetaProducto v-for="p in resultado.lista" :key="p.id" :producto="p" />
    </div>
    <div v-else class="tarjeta vacio">
      <span class="vacio__icono"><SearchX :size="28" /></span>
      <h3>No se encontraron productos</h3>
      <p>Prueba con otra palabra o quita algunos filtros.</p>
      <button class="btn btn--primario" @click="limpiar">Ver todos los productos</button>
    </div>
  </section>
</template>

<style scoped>
.hero { padding: 28px 0 0; }
.hero__caja { background: var(--verde-900); color: #fff; border-radius: 22px; padding: clamp(26px, 5vw, 48px); position: relative; overflow: hidden;
  background-image: radial-gradient(circle at 92% 0%, rgba(214,240,168,.16) 0 160px, transparent 161px), radial-gradient(circle at 70% 120%, rgba(255,255,255,.06) 0 200px, transparent 201px); }
.hero h1 { font-size: clamp(30px, 5vw, 48px); line-height: 1.05; font-weight: 800; letter-spacing: -.03em; margin: 16px 0 12px; max-width: 14ch; }
.hero__caja > p { color: rgba(255,255,255,.82); font-size: 17px; max-width: 46ch; }
.hero__pasos { list-style: none; padding: 0; margin: 26px 0 0; display: flex; flex-wrap: wrap; gap: 10px 22px; font-size: 14.5px; color: rgba(255,255,255,.9); }
.hero__pasos li { display: flex; align-items: center; gap: 8px; }
.hero__pasos strong { width: 24px; height: 24px; border-radius: 50%; background: var(--lima); color: var(--verde-950); display: grid; place-items: center; font-size: 13px; }
.catalogo { margin-top: 36px; }
.catalogo__cabecera { align-items: flex-end; flex-wrap: wrap; margin-bottom: 14px; }
.filtros { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.buscador { display: flex; align-items: center; gap: 10px; height: 54px; padding: 0 14px; border: 1.5px solid var(--borde-fuerte); border-radius: var(--radio); color: var(--texto-2); background: var(--blanco); }
.buscador:focus-within { border-color: var(--verde-700); box-shadow: 0 0 0 3px rgba(29,107,53,.15); }
.buscador input { flex: 1; border: 0; outline: 0; font-size: 17px; background: none; min-width: 0; }
.buscador__limpiar { border: 0; background: var(--gris-suave); border-radius: 50%; width: 28px; height: 28px; display: grid; place-items: center; cursor: pointer; }
.filtros__grilla { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.filtros__grilla label { display: flex; align-items: center; gap: 6px; color: var(--texto); }
.categorias { display: flex; gap: 8px; flex-wrap: wrap; }
.chip { min-height: 36px; padding: 0 14px; border-radius: 99px; border: 1.5px solid var(--borde-fuerte); background: var(--blanco); font-weight: 600; font-size: 14px; cursor: pointer; color: var(--texto-2); }
.chip:hover { border-color: var(--verde-700); color: var(--verde-700); }
.chip--activo, .chip--activo:hover { background: var(--verde-700); border-color: var(--verde-700); color: #fff; }
.resultados__info { margin: 22px 0 14px; flex-wrap: wrap; }
.velocidad { display: inline-flex; align-items: center; gap: 4px; }
.grilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 18px; }
@media (max-width: 900px) { .filtros__grilla { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { .filtros__grilla { grid-template-columns: 1fr; } .grilla { grid-template-columns: 1fr; } }
</style>
