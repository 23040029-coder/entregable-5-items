const API_URL = 'https://rubrika.mx/api/v1'

export async function obtenerToken(correo, licencia) {
  const email = correo.trim()
  const license_key = licencia.trim()

  if (!email || !license_key) {
    throw new Error('Ingresa tu correo y tu licencia.')
  }

  const respuesta = await fetch(`${API_URL}/auth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({ email, license_key })
  })

  const datos = await respuesta.json()

  if (!respuesta.ok) {
    throw new Error(datos.error || datos.message || `Error ${respuesta.status}`)
  }

  return datos
}

async function peticionConToken(ruta, opciones = {}) {
  const token = localStorage.getItem('token')
  if (!token) {
    throw new Error('No hay token guardado. Inicia sesión primero.')
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...opciones.headers
    }
  })

  if (respuesta.status === 401) {
    localStorage.removeItem('token')
    throw new Error('Tu token no es válido o ya expiró. Vuelve a iniciar sesión.')
  }

  if (respuesta.status === 204) {
    return null
  }

  const datos = await respuesta.json()

  if (!respuesta.ok) {
    const error = new Error(datos.error || datos.message || `Error ${respuesta.status}`)
    error.detalles = datos.details || {}
    throw error
  }

  return datos
}

export async function obtenerPerfil() {
  return peticionConToken('/me')
}

export async function obtenerItems(busqueda = '', pagina = 1) {
  const params = new URLSearchParams()
  if (busqueda) params.append('q', busqueda)
  params.append('page', pagina)
  return peticionConToken(`/items?${params.toString()}`)
}

export async function obtenerItem(id) {
  return peticionConToken(`/items/${id}`)
}

export async function crearItem(datos) {
  return peticionConToken('/items', {
    method: 'POST',
    body: JSON.stringify(datos)
  })
}

export async function actualizarItem(id, datos) {
  return peticionConToken(`/items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(datos)
  })
}

export async function eliminarItem(id) {
  return peticionConToken(`/items/${id}`, {
    method: 'DELETE'
  })
}