<script setup>
import { ref } from 'vue'
import LoginForm from './components/LoginForm.vue'
import PerfilUsuario from './components/PerfilUsuario.vue'
import ListaItems from './components/ListaItems.vue'
import FormularioItem from './components/FormularioItem.vue'

const token = ref(localStorage.getItem('token'))
const mostrarFormulario = ref(false)
const itemEditando = ref(null)
const recargarPerfil = ref(0)

function alIniciarSesion(nuevoToken) {
  token.value = nuevoToken
}

function alCerrarSesion() {
  localStorage.removeItem('token')
  token.value = null
  cerrarFormulario()
}

function nuevoItem() {
  itemEditando.value = null
  mostrarFormulario.value = true
}

function editarItem(item) {
  itemEditando.value = item
  mostrarFormulario.value = true
}

function cerrarFormulario() {
  mostrarFormulario.value = false
  itemEditando.value = null
}

function alGuardar() {
  cerrarFormulario()
  recargarPerfil.value++
}

function alEliminar() {
  recargarPerfil.value++
}
</script>

<template>
  <template v-if="token">
    <PerfilUsuario :key="recargarPerfil" @sesion-cerrada="alCerrarSesion" />

    <FormularioItem
      v-if="mostrarFormulario"
      :item="itemEditando"
      @guardado="alGuardar"
      @cancelar="cerrarFormulario"
    />

    <ListaItems
      v-else
      @nuevo="nuevoItem"
      @editar="editarItem"
      @eliminado="alEliminar"
    />
  </template>
  <LoginForm v-else @sesion-iniciada="alIniciarSesion" />
</template>