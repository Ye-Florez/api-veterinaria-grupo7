import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Cargando } from '../componentes/Estado'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { usuario, cargando, entrar } = useAuth()
  const location = useLocation()
  const [error, setError] = useState('')
  const [entrando, setEntrando] = useState(false)

  const desde = location.state?.desde
  const destino = desde ? `${desde.pathname}${desde.search ?? ''}` : '/'

  if (cargando) return <Cargando texto="Verificando tu sesión…" />
  if (usuario) return <Navigate to={destino} replace />

  async function alEntrar() {
    setError('')
    setEntrando(true)
    try {
      await entrar() 
    } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user') {
        setError('No se pudo iniciar sesión con Google. Intenta de nuevo.')
      }
    } finally {
      setEntrando(false)
    }
  }

  return (
    <section className="tarjeta login">
      <h1>Iniciar sesión</h1>
      <p>Entra con tu cuenta de Google para crear, editar o cancelar citas.</p>
      {error && (
        <p className="aviso aviso-error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="boton" onClick={alEntrar} disabled={entrando}>
        {entrando ? 'Abriendo Google…' : 'Entrar con Google'}
      </button>
    </section>
  )
}