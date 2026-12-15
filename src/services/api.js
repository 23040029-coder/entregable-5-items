const API_URL = 'https://rubrika.mx/api/v1'

export async function obtenerToken(correo, licencia) {
  const email = correo.trim()
  const license_key = licencia.trim()
  if (!email || !license_key) throw new Error('Ingresa tu correo y tu licencia.')

  const respuesta = await fetch(`${API_URL}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, license_key })
  })
  const datos = await leerRespuesta(respuesta)
  if (!respuesta.ok) throw crearError(datos, respuesta.status)
  return datos
}

async function leerRespuesta(respuesta) {
  if (respuesta.status === 204) return null
  const texto = await respuesta.text()
  if (!texto) return null
  try {
    return JSON.parse(texto)
  } catch {
    return { message: texto }
  }
}

function crearError(datos, status) {
  const error = new Error(datos?.error || datos?.message || `Error ${status}`)
  error.status = status
  error.detalles = datos?.errors || datos?.detalles || {}
  return error
}

async function peticionConToken(ruta, opciones = {}) {
  const token = localStorage.getItem('token')
  if (!token) throw new Error('No hay token guardado. Inicia sesión primero.')

  let respuesta
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        Accept: 'application/json',
        ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
        ...opciones.headers,
        Authorization: `Bearer ${token}`
      }
    })
  } catch {
    throw new Error(navigator.onLine
      ? 'No se pudo conectar con la API. Intenta de nuevo.'
      : 'Sin conexión y sin datos guardados para esta consulta.')
  }

  const datos = await leerRespuesta(respuesta)
  if (respuesta.status === 401) {
    localStorage.removeItem('token')
    throw crearError({ message: 'Tu token no es válido o ya expiró. Vuelve a iniciar sesión.' }, 401)
  }
  if (!respuesta.ok) throw crearError(datos, respuesta.status)
  return datos
}

export function obtenerPerfil() {
  return peticionConToken('/me')
}

export function obtenerItems(busqueda = '', pagina = 1) {
  const parametros = new URLSearchParams({ page: pagina, per_page: 5 })
  if (busqueda) parametros.append('q', busqueda)
  return peticionConToken(`/items?${parametros}`)
}

export function obtenerItem(id) {
  return peticionConToken(`/items/${id}`)
}

export function crearItem(datos) {
  return peticionConToken('/items', { method: 'POST', body: JSON.stringify(datos) })
}

export function actualizarItem(id, datos) {
  return peticionConToken(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(datos) })
}

export function eliminarItem(id) {
  return peticionConToken(`/items/${id}`, { method: 'DELETE' })
}
