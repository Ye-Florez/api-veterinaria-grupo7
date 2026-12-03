import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import { Cargando, ErrorMensaje, Vacio } from '../componentes/Estado'
import { useAuth } from '../context/AuthContext'
import { ESTADOS, fechaHora, pesos } from '../formato'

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
      <p className="migas">
        <Link to="/">Citas</Link> / Historial
      </p>
      <h1>Historial de {mascota.nombre}</h1>
      <p className="nota">
        Dueño: {mascota.propietario_nombre} · {citas.length} citas
      </p>

      {aviso && (
        <p className="aviso aviso-error" role="alert">
          {aviso}
        </p>
      )}

      {citas.length === 0 ? (
        <Vacio titulo="Sin citas" texto="Esta mascota todavía no tiene citas." />
      ) : (
        <ul className="lista">
          {citas.map((cita) => (
            <li key={cita.id} className="fila">
              <div>
                <Link to={`/citas/${cita.id}`} className="fila-titulo">
                  {cita.motivo}
                </Link>
                <p className="fila-detalle">
                  {fechaHora(cita.fecha_hora)} · {pesos(cita.costo)}
                </p>
              </div>
              <span className={`insignia insignia-${cita.estado}`}>{ESTADOS[cita.estado]}</span>
              <div className="acciones">
                {cita.estado === 'programada' && cita.es_mio && (
                  <button
                    type="button"
                    className="boton boton-secundario"
                    onClick={() => cancelar(cita)}
                    disabled={cancelando === cita.id}
                  >
                    {cancelando === cita.id ? 'Cancelando…' : 'Cancelar'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}