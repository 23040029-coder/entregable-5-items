<script setup>
import { ref } from 'vue'
import { obtenerToken } from '../services/api.js'

const emit = defineEmits(['sesion-iniciada'])

const correo = ref('')
const licencia = ref('')
const mensaje = ref('')
const cargando = ref(false)

async function iniciarSesion() {
  mensaje.value = ''
  cargando.value = true

  try {
    const respuesta = await obtenerToken(correo.value.trim(), licencia.value.trim())
    console.log(respuesta)

    const tokenRecibido = respuesta.token || respuesta.access_token

    if (!tokenRecibido) {
      throw new Error('La API respondió correctamente, pero no incluyó un token.')
    }

    localStorage.setItem('token', tokenRecibido)
    mensaje.value = 'Sesión iniciada. Token guardado.'
    emit('sesion-iniciada', tokenRecibido)
  } catch (error) {
    mensaje.value = 'Error: ' + error.message
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <h1>Acceso a la API</h1>

  <form @submit.prevent="iniciarSesion" autocomplete="off">
    <label>Correo</label>
    <input v-model="correo" type="email" required />

    <label>Licencia</label>
    <input v-model="licencia" type="password" required />

    <button type="submit" :disabled="cargando">
      {{ cargando ? 'Obteniendo token...' : 'Obtener token' }}
    </button>
  </form>

  <p>{{ mensaje }}</p>
</template>