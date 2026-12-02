import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { createContext, useContext, useEffect, useState } from 'react'
import { auth, proveedorGoogle } from '../firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)

  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const dejarDeEscuchar = onAuthStateChanged(auth, (u) => {
      setUsuario(u)
      setCargando(false)
    })
    return dejarDeEscuchar
  }, [])

  const entrar = () => signInWithPopup(auth, proveedorGoogle)
  const salir = () => signOut(auth)

  return (
    <AuthContext.Provider value={{ usuario, cargando, entrar, salir }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}