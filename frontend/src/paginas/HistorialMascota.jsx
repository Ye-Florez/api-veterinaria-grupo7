import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import { Cargando, ErrorMensaje, Vacio } from '../componentes/Estado'
import { useAuth } from '../context/AuthContext'
import { ESTADOS, dia, fechaHora, hora, pesos } from '../formato'

export default function HistorialMascota() {
  const { id } = useParams() 
  const { usuario, cargando: cargandoSesion } = useAuth()
  const [mascota, setMascota] = useState(null)
  const [citas, setCitas] = useState(null)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState('')
  const [cancelando, setCancelando] = useState(null)

  const cargar = useCallback(async () => {
    setError(null)
    setCitas(null)
    try {
      setMascota(await api(`/api/mascotas/${id}/`))
      setCitas(await api(`/api/mascotas/${id}/historial/`)) 
    } catch (e) {
      setError(e)
    }
  }, [id])

  useEffect(() => {
    if (!cargandoSesion) cargar()
  }, [cargar, cargandoSesion, usuario])

  async function cancelar(cita) {
    setAviso('')
    setCancelando(cita.id)
    try {
      const actualizada = await api(`/api/citas/${cita.id}/cancelar/`, { method: 'POST' }) 
      setCitas(citas.map((c) => (c.id === cita.id ? actualizada : c)))
    } catch (e) {
      setAviso(e.message) 
    } finally {
      setCancelando(null)
    }
  }

  if (error) return <ErrorMensaje error={error} alReintentar={cargar} />
  if (!citas) return <Cargando texto="Cargando el historial…" />

  return (
    <section>
      <div className="cabecera-pagina">
        <p className="migas">
          <Link to="/">Citas</Link> / Historial
        </p>
        <h1>Historial de {mascota.nombre}</h1>
        <p className="nota">Dueño: {mascota.propietario_nombre}</p>
        <p className="nota">{citas.length === 1 ? '1 cita' : `${citas.length} citas`}</p>
      </div>

      {aviso && (
        <p className="aviso aviso-error" role="alert">
          {aviso}
        </p>
      )}

      {citas.length === 0 ? (
        <Vacio titulo="Sin citas" texto="Esta mascota todavía no tiene citas." />
      ) : (
        <ul className="agenda">
          {citas.map((cita) => (
            <li key={cita.id} className={`cita cita-${cita.estado}`}>
              <time className="cita-hora" dateTime={cita.fecha_hora} title={fechaHora(cita.fecha_hora)}>
                <span className="cita-reloj">{hora(cita.fecha_hora)}</span>
                <span className="cita-dia">{dia(cita.fecha_hora, { conAnio: true })}</span>
              </time>
              <div className="cita-cuerpo">
                <p className="cita-titulo">
                  <Link to={`/citas/${cita.id}`}>{cita.motivo}</Link>
                </p>
                <p className="cita-pie">
                  <span className={`insignia insignia-${cita.estado}`}>{ESTADOS[cita.estado]}</span>
                  <span className="nota">Creada por {cita.creado_por_nombre ?? 'otra persona'}</span>
                </p>
              </div>
              <div className="cita-lado">
                <p className="cita-costo">{pesos(cita.costo)}</p>
                {cita.estado === 'programada' && cita.es_mio && (
                  <div className="acciones">
                    <button
                      type="button"
                      className="boton boton-secundario boton-chico"
                      onClick={() => cancelar(cita)}
                      disabled={cancelando === cita.id}
                    >
                      {cancelando === cita.id ? 'Cancelando…' : 'Cancelar'}
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}