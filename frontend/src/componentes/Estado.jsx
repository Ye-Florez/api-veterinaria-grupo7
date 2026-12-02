import { useEffect, useState } from 'react'

export function Cargando({ texto = 'Cargando…' }) {
  const [lento, setLento] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLento(true), 4000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="estado" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{texto}</p>
      {lento && (
        <p className="nota">
          El servidor está despertando. La primera visita del día puede tardar cerca de un minuto.
        </p>
      )}
    </div>
  )
}

const TITULOS = {
  0: 'Error de red',
  401: 'Necesitas iniciar sesión',
  403: 'Sin permiso',
  404: 'No encontrado',
}

export function ErrorMensaje({ error, alReintentar }) {
  return (
    <div className="estado estado-error" role="alert">
      <p className="estado-titulo">{TITULOS[error.status] ?? 'Algo salió mal'}</p>
      <p>{error.message}</p>
      {alReintentar && (
        <button type="button" className="boton" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  )
}

export function Vacio({ titulo, texto }) {
  return (
    <div className="estado">
      <p className="estado-titulo">{titulo}</p>
      <p>{texto}</p>
    </div>
  )
}