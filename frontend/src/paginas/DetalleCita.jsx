import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api'
import { Cargando, ErrorMensaje } from '../componentes/Estado'
import { useAuth } from '../context/AuthContext'
import { ESTADOS, fechaHora, pesos } from '../formato'

export default function DetalleCita() {
  const { id } = useParams() // la ruta es /citas/:id
  const { usuario, cargando: cargandoSesion } = useAuth()
  const navigate = useNavigate()
  const [cita, setCita] = useState(null)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cargar = useCallback(async () => {
    setError(null)
    setCita(null)
    try {
      setCita(await api(`/api/citas/${id}/`))
    } catch (e) {
      setError(e)
    }
  }, [id])

  useEffect(() => {
    if (!cargandoSesion) cargar()
  }, [cargar, cargandoSesion, usuario])

  async function cancelar() {
    setAviso('')
    setEnviando(true)
    try {
      setCita(await api(`/api/citas/${id}/cancelar/`, { method: 'POST' }))
    } catch (e) {
      setAviso(e.message)
    } finally {
      setEnviando(false)
    }
  }

  async function borrar() {
    if (!window.confirm('¿Borrar esta cita?')) return
    setAviso('')
    setEnviando(true)
    try {
      await api(`/api/citas/${id}/`, { method: 'DELETE' })
      navigate('/')
    } catch (e) {
      setAviso(e.message)
      setEnviando(false)
    }
  }

  if (error) return <ErrorMensaje error={error} alReintentar={cargar} />
  if (!cita) return <Cargando texto="Cargando la cita…" />

  return (
    <section className={`tarjeta tarjeta-angosta tarjeta-estado cita-${cita.estado}`}>
      <div className="cabecera-pagina">
        <p className="migas">
          <Link to="/">Citas</Link> / Cita #{cita.id}
        </p>
        <h1>{cita.motivo}</h1>
        <p>
          <span className={`insignia insignia-${cita.estado}`}>{ESTADOS[cita.estado]}</span>
        </p>
      </div>

      <dl className="datos">
        <dt>Mascota</dt>
        <dd>
          <Link to={`/mascotas/${cita.mascota}/historial`}>{cita.mascota_nombre}</Link> (ver historial)
        </dd>
        <dt>Fecha y hora</dt>
        <dd>{fechaHora(cita.fecha_hora)}</dd>
        <dt>Costo</dt>
        <dd>{pesos(cita.costo)}</dd>
        <dt>Creada por</dt>
        <dd>{cita.creado_por_nombre ?? 'Sin registro'}</dd>
      </dl>

      {aviso && (
        <p className="aviso aviso-error" role="alert">
          {aviso}
        </p>
      )}

      {cita.es_mio && (
        <div className="acciones pie-tarjeta">
          <Link to={`/citas/${cita.id}/editar`} className="boton boton-secundario">
            Editar
          </Link>
          {cita.estado === 'programada' && (
            <button type="button" className="boton boton-secundario" onClick={cancelar} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Cancelar cita'}
            </button>
          )}
          <button type="button" className="boton boton-peligro" onClick={borrar} disabled={enviando}>
            Borrar
          </button>
        </div>
      )}
    </section>
  )
}