/**
 * Listas fijas que usa la interfaz (categorías, unidades de venta, departamentos).
 */

/** Categorías predefinidas de productos (HU03: filtrar por categoría). */
export const CATEGORIAS = [
  { id: 'frutas', nombre: 'Frutas', color: '#e9f3d6', texto: '#4a6b12' },
  { id: 'hortalizas', nombre: 'Hortalizas', color: '#dff0dd', texto: '#1f6b35' },
  { id: 'tuberculos', nombre: 'Tubérculos', color: '#f1ead8', texto: '#7a5a1f' },
  { id: 'granos', nombre: 'Granos', color: '#f4e4d6', texto: '#8a4b1d' },
  { id: 'cafe-cacao', nombre: 'Café y cacao', color: '#ece2da', texto: '#6b3f24' },
  { id: 'lacteos-huevos', nombre: 'Lácteos y huevos', color: '#f6f0dc', texto: '#7a6512' }
]

/**
 * Unidades de venta. Hallazgo H1 de las pruebas en Maze: "por unidad" no era claro,
 * por eso el precio se muestra como "$4.800 / libra".
 */
export const UNIDADES = ['libra', 'kilo', 'arroba', 'bulto', 'unidad', 'docena', 'canastilla', 'atado']

/** Departamentos de Colombia para la ubicación del productor. */
export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare', 'Cauca',
  'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta',
  'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander',
  'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada'
]

/** Tipos de producción sugeridos en el registro (HU01). */
export const TIPOS_PRODUCCION = ['Frutas y hortalizas', 'Tubérculos', 'Granos', 'Café y cacao', 'Lácteos y huevos', 'Producción mixta']

/**
 * Busca una categoría por su id.
 * @param {string} id Id de la categoría.
 * @returns {{id:string,nombre:string,color:string,texto:string}}
 */
export function categoriaPorId(id) {
  return CATEGORIAS.find((c) => c.id === id) ?? { id, nombre: id, color: '#e3efdc', texto: '#1f6b35' }
}
