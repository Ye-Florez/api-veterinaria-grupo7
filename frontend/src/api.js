import { auth } from './firebase'

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, datos) {
    super(mensajePara(status, datos))
    this.status = status
    this.datos = datos
  }
}

function mensajePara(status, datos) {
  if (status === 0) return 'No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.'
  if (status === 401) return 'Necesitas iniciar sesión para hacer esto.'
  if (status === 403) return datos?.detail || 'Este registro no es tuyo.'
  if (status === 404) return 'No se encontró el registro.'
  if (datos?.detail) return datos.detail
  if (status >= 500) return 'El servidor tuvo un problema. Intenta de nuevo en un momento.'
  return 'Revisa los datos marcados.'
}

export async function api(ruta, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const usuario = auth.currentUser
  if (usuario) {
    headers.Authorization = `Bearer ${await usuario.getIdToken()}`
  }

  let respuesta
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, null)
  }

  if (respuesta.status === 204) return null
  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) throw new ApiError(respuesta.status, datos)
  return datos
}