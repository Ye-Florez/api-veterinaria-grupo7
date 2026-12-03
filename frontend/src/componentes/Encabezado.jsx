import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function Encabezado() {
  const { usuario, cargando, salir } = useAuth()
  const navigate = useNavigate()

  async function cerrarSesion() {
    await salir()
    navigate('/')
  }

  return (
    <header className="encabezado">
      <Link to="/" className="marca">
        Clínica veterinaria
      </Link>
      <nav className="nav" aria-label="Principal">
        <NavLink to="/" end>
          Citas
        </NavLink>
        <NavLink to="/citas/nueva">Nueva cita</NavLink>
      </nav>
      <div className="sesion">
        {cargando ? null : usuario ? (
          <>
            <span className="usuario">
              {usuario.photoURL && (
                <img src={usuario.photoURL} alt="" className="avatar" referrerPolicy="no-referrer" />
              )}
              <span className="nombre" title={usuario.displayName}>
                {usuario.displayName}
              </span>
            </span>
            <button type="button" className="boton boton-secundario boton-chico" onClick={cerrarSesion}>
              Salir
            </button>
          </>
        ) : (
          <Link to="/login" className="boton">
            Entrar con Google
          </Link>
        )}
      </div>
    </header>
  )
}