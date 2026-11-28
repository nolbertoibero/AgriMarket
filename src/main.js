import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { cargarDatosDemostracion } from './data/semilla.js'
import './assets/estilos.css'

/**
 * Punto de entrada de AgriMarket.
 * 1. Carga los datos de demostración en la caché si es la primera vez.
 * 2. Crea la aplicación Vue con el router y la monta en #app.
 */
cargarDatosDemostracion()
createApp(App).use(router).mount('#app')
