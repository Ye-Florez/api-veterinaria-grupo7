import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api'
import { Cargando, ErrorMensaje } from '../componentes/Estado'

const VACIO = { mascota: '', fecha_hora: '', motivo: '', costo: '0' }

// Trae todas las mascotas recorriendo las páginas de la API.
async function todasLasMascotas() {
  const mascotas = []
  for (let pagina = 1; ; pagina++) {
    const datos = await api(`/api/mascotas/?page=${pagina}`)
    mascotas.push(...datos.results)
    if (!datos.next) return mascotas
  }
}

export default function FormularioCita() {
  const { id } = useParams() 
  const editando = Boolean(id)
  const navigate = useNavigate()

  const [valores, setValores] = useState(VACIO)
  const [mascotas, setMascotas] = useState(null)
  const [errores, setErrores] = useState({})
  const [errorCarga, setErrorCarga] = useState(null)
  const [aviso, setAviso] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [ajena, setAjena] = useState(false)

  useEffect(() => {
    async function cargar() {
      try {
        setMascotas(await todasLasMascotas())
        if (editando) {
          const cita = await api(`/api/citas/${id}/`)
          setAjena(!cita.es_mio)
          setValores({
            mascota: String(cita.mascota),
            fecha_hora: cita.fecha_hora.slice(0, 16), 
            motivo: cita.motivo,
            costo: cita.costo,
          })
        }
      } catch (e) {
        setErrorCarga(e)
      }
    }
    cargar()
  }, [id, editando])

  function cambiar(e) {
    setValores({ ...valores, [e.target.name]: e.target.value })
  }

  async function guardar(e) {
    e.preventDefault()
    setErrores({})
    setAviso('')
    setGuardando(true)
    try {
      const cuerpo = { ...valores, mascota: Number(valores.mascota) }
      const cita = editando
        ? await api(`/api/citas/${id}/`, { method: 'PATCH', body: cuerpo })
        : await api('/api/citas/', { method: 'POST', body: cuerpo })
      navigate(`/citas/${cita.id}`)
    } catch (e) {
      if (e.status === 400 && e.datos && !e.datos.detail) {
        setErrores(e.datos) 
        setAviso(e.datos.non_field_errors?.join(' ') ?? '')
      } else {
        setAviso(e.message) 
      }
    } finally {
      setGuardando(false)
    }
  }

  if (errorCarga) return <ErrorMensaje error={errorCarga} />
  if (!mascotas) return <Cargando texto="Preparando el formulario…" />
  if (ajena) {
    return (
      <ErrorMensaje error={{ status: 403, message: 'Esta cita no es tuya, así que no puedes editarla.' }} />
    )
  }

  const errorDe = (campo) =>
    errores[campo] && (
      <span className="error-campo" id={`error-${campo}`}>
        {errores[campo].join(' ')}
      </span>
    )

  return (
    <section className="tarjeta tarjeta-angosta">
      <div className="cabecera-pagina">
        <h1>{editando ? 'Editar cita' : 'Nueva cita'}</h1>
      </div>

      {aviso && (
        <p className="aviso aviso-error" role="alert">
          {aviso}
        </p>
      )}

      <form className="formulario" onSubmit={guardar} noValidate>
        <label htmlFor="mascota">Mascota</label>
        <select
          id="mascota"
          name="mascota"
          value={valores.mascota}
          onChange={cambiar}
          aria-invalid={Boolean(errores.mascota)}
          aria-describedby="error-mascota"
        >
          <option value="">Elige una mascota</option>
          {mascotas.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre} ({m.propietario_nombre})
            </option>
          ))}
        </select>
        {errorDe('mascota')}

        <label htmlFor="fecha_hora">Fecha y hora</label>
        <input
          id="fecha_hora"
          name="fecha_hora"
          type="datetime-local"
          value={valores.fecha_hora}
          onChange={cambiar}
          aria-invalid={Boolean(errores.fecha_hora)}
          aria-describedby="error-fecha_hora"
        />
        {errorDe('fecha_hora')}

        <label htmlFor="motivo">Motivo</label>
        <input
          id="motivo"
          name="motivo"
          value={valores.motivo}
          onChange={cambiar}
          aria-invalid={Boolean(errores.motivo)}
          aria-describedby="error-motivo"
        />
        {errorDe('motivo')}

        <label htmlFor="costo">Costo (COP)</label>
        <input
          id="costo"
          name="costo"
          type="number"
          step="0.01"
          value={valores.costo}
          onChange={cambiar}
          aria-invalid={Boolean(errores.costo)}
          aria-describedby="error-costo"
        />
        {errorDe('costo')}

        <div className="acciones pie-tarjeta">
          <button type="submit" className="boton" disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
          <Link to={editando ? `/citas/${id}` : '/'} className="boton boton-secundario">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  )
}