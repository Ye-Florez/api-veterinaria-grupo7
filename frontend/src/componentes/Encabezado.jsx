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
      <nav className="nav">
        <NavLink to="/" end>
          Citas
        </NavLink>
        <NavLink to="/citas/nueva">Nueva cita</NavLink>
      </nav>
      <div className="sesion">
        {cargando ? null : usuario ? (
          <>
            {usuario.photoURL && (
              <img src={usuario.photoURL} alt="" className="avatar" referrerPolicy="no-referrer" />
            )}
            <span className="nombre">{usuario.displayName}</span>
            <button type="button" className="boton boton-secundario" onClick={cerrarSesion}>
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