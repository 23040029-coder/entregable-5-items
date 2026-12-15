<script setup>
import { ref } from 'vue'
import { crearItem, actualizarItem } from '../services/api.js'
import { enLinea } from '../services/conexion.js'
import { guardarPendiente } from '../services/sincronizacion.js'

const props = defineProps({
  item: { type: Object, default: null }
})

const emit = defineEmits(['guardado', 'cancelar'])

const editando = props.item !== null

const nombre = ref(editando ? props.item.name : '')
const descripcion = ref(editando ? (props.item.description || '') : '')
const precio = ref(editando ? Number(props.item.price) : 0)
const cantidad = ref(editando ? props.item.quantity : 0)

const guardando = ref(false)
const error = ref('')
const errores = ref({})

async function guardar() {
  error.value = ''
  errores.value = {}

  if (!nombre.value.trim()) {
    errores.value = { name: ['El nombre es obligatorio'] }
    return
  }

  guardando.value = true

  const datos = {
    name: nombre.value,
    description: descripcion.value || null,
    price: precio.value,
    quantity: cantidad.value
  }

  try {
    if (!enLinea.value) {
      await guardarPendiente(
        editando ? 'editar' : 'crear',
        editando ? props.item.id : null,
        datos
      )
      emit('guardado', 'Guardado sin conexión. Se enviará cuando vuelva Internet.')
      return
    }

    if (editando) {
      await actualizarItem(props.item.id, datos)
    } else {
      await crearItem(datos)
    }

    emit('guardado', editando ? 'Item actualizado.' : 'Item creado.')
  } catch (e) {
    error.value = e.message
    errores.value = e.detalles || {}
  } finally {
    guardando.value = false
  }
}
</script>