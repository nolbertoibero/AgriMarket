# AgriMarket – Del campo a tu mesa (v2.1)

Prototipo **funcional** de AgriMarket hecho solo con **frontend en Vue 3**, a partir del documento *Agrimarket – Entrega II* (requisitos, historias de usuario HU01–HU05, UI Kit y prototipo de Figma).

**No tiene base de datos ni servidor.** Toda la información se guarda en la **caché del navegador (localStorage)** como JSON, con el prefijo `agrimarket:`. Los datos se conservan al recargar o cerrar el navegador.

---

## 1. Cómo ejecutarlo

Requisito: **Node.js 18 o superior**.

```bash
npm install
npm run dev
```

Abre la dirección que muestra la consola (normalmente http://localhost:5173).
Versión de producción: `npm run build` (carpeta `dist/`, funciona en cualquier hosting estático).

## 2. Cómo probarlo

| Perfil | Cómo entra |
|---|---|
| **Consumidor** | No necesita cuenta. Entra al catálogo, abre un producto y envía la solicitud con su nombre y celular. |
| **Productor** | Menú **«Soy productor» → Ingresar** con `productor@demo.com` / `demo123` (Finca La Esperanza). Los demás productores de ejemplo usan también `demo123`. |

**Prueba recomendada (HU04 + HU05 en vivo):** abre la app en **dos pestañas**. En una entra como productor al panel; en la otra, como consumidor, solicita un producto de Finca La Esperanza. La campana del productor se actualiza sola, y cuando el productor acepta o rechaza, la pestaña del consumidor cambia el estado sin recargar.

En el pie de página está **«Restablecer datos de demostración»**, que vuelve a cargar los datos iniciales.

## 3. Historias de usuario implementadas

| HU | Criterios cubiertos | Dónde |
|---|---|---|
| **HU01** Registro de productor | Nombre, correo, contraseña, ubicación y tipo de producción; correo único; error específico por campo; mensaje de confirmación y redirección al panel. | `views/auth/RegistroView.vue`, `stores/sesion.js` |
| **HU02** Publicación de productos | Nombre, descripción, precio, cantidad e imagen; aparece en el catálogo al guardar; editar, pausar y eliminar; no se publica sin precio o cantidad. | `views/productor/ProductoFormView.vue`, `PanelView.vue`, `stores/productos.js` |
| **HU03** Búsqueda y filtrado | Palabra clave (sin importar tildes), categoría, ubicación y disponibilidad; mensaje «No se encontraron productos»; se muestra el tiempo de respuesta (< 3 s). | `views/consumidor/CatalogoView.vue` |
| **HU04** Solicitud de compra | Cantidad desde la publicación; confirmación «Solicitud enviada»; queda «pendiente»; no se puede pedir más que el inventario. | `views/consumidor/ProductoView.vue`, `SolicitudView.vue`, `stores/solicitudes.js` |
| **HU05** Notificación al productor | Aviso en la plataforma (campana + mensaje emergente) con producto, cantidad y contacto; aceptar o rechazar desde el panel; el estado se actualiza solo para el consumidor. | `components/CampanaNotificaciones.vue`, `TarjetaSolicitud.vue`, `stores/notificaciones.js` |

## 4. Mejoras de la versión 2.1 (hallazgos de las pruebas en Maze, sección 9.8)

| Hallazgo | Ajuste aplicado |
|---|---|
| H8 | Se eliminó el selector «Vista Consumidor / Vista Productor»; botón **«Soy productor»** con Ingresar y Crear cuenta. |
| H6 | Botón principal **«+ Nuevo producto»** arriba del panel. |
| H5 | **«Tomar o subir foto»** en lugar de «URL de imagen» (en celular abre la cámara; la foto se comprime para ahorrar datos). |
| H1 | Campo **«Unidad de venta»**; el precio se muestra como «$ 4.800 / libra». |
| H2 | Imagen más pequeña en el detalle; en celular el total y «Solicitar compra» quedan **fijos abajo**. |
| H11 | Filtros con ícono, etiqueta visible, mayor contraste y texto de 14–16 px. |
| H14 | **Toda la tarjeta** del producto es clicable y la búsqueda funciona. |
| H3, H4 | Estado **«Agotado» automático** cuando el inventario llega a 0 y formulario de compra deshabilitado. |
| H7 | «Solicitudes recibidas» va **debajo del resumen**; la tarjeta «Pendientes» es clicable. |
| H9 | **Registro en dos pasos** con barra de progreso y botón para ver la contraseña. |
| H13 | «Teléfono o correo» pasó a **«Celular (WhatsApp)»**, con botón para escribir por WhatsApp. |
| Pantallas faltantes | Se agregaron **«Solicitud enviada»**, **resultados filtrados** (con resumen de filtros) y **«Producto publicado»**. |

## 5. Estructura del proyecto

```
src/
├── main.js                  Arranque: carga datos de demostración y monta Vue
├── App.vue                  Encabezado + vista actual + pie + avisos
├── router/index.js          Rutas y protección del panel del productor
├── services/
│   ├── CacheService.js      Lee/escribe JSON en localStorage (reemplaza la base de datos)
│   ├── coleccionPersistente.js  Lista reactiva que se guarda sola y se sincroniza entre pestañas
│   ├── seguridad.js         Hash de contraseñas (no se guardan en texto plano)
│   └── imagenes.js          Reduce y comprime fotos antes de guardarlas
├── stores/                  Estado de la aplicación (lógica de negocio)
│   ├── sesion.js            Productores, registro, ingreso, sesión (HU01)
│   ├── productos.js         Publicaciones e inventario (HU02)
│   ├── solicitudes.js       Solicitudes de compra y su estado (HU04, HU05)
│   ├── notificaciones.js    Avisos al productor (HU05)
│   └── avisos.js            Mensajes emergentes
├── data/
│   ├── catalogos.js         Categorías, unidades de venta, departamentos
│   └── semilla.js           Datos de demostración (basados en el prototipo)
├── utils/                   Formato de pesos/fechas, validaciones de formularios
├── components/              Piezas reutilizables (tarjeta de producto, campana, selector de cantidad…)
└── views/
    ├── consumidor/          Catálogo, detalle, solicitud enviada, mis solicitudes
    ├── auth/                Ingresar, registro en dos pasos
    └── productor/           Panel, formulario de producto, producto publicado
```

Flujo de datos: **Vista (.vue) → store → coleccionPersistente → CacheService → localStorage**. Ningún componente toca localStorage directamente.

## 6. Notas

* **Ver la caché:** F12 → pestaña *Application* (o *Almacenamiento*) → *Local Storage* → claves `agrimarket:…`.
* **Fotos:** se guardan dentro de la caché, reducidas a 800 px y comprimidas (normalmente 30–120 KB). El navegador permite unos 5 MB en total; si se llena, la app avisa.
* **Consumidor sin cuenta:** la app recuerda en la caché qué solicitudes se enviaron desde ese navegador, para mostrarlas en «Mis solicitudes».
* **Seguridad:** las contraseñas se guardan como hash; es suficiente para un prototipo académico. En producción el hash y el control de acceso se harían en un servidor.
* **Fuera del alcance del MVP** (según el documento): pagos en línea, logística de envíos, publicación por voz y modo sin conexión.
