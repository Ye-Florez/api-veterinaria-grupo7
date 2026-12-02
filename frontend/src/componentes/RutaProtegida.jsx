import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { Cargando } from './Estado'

export default function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <Cargando texto="Verificando tu sesión…" />
  if (!usuario) return <Navigate to="/login" replace state={{ desde: location }} />
  return children
}