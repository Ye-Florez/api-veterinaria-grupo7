import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api'
import { Cargando, ErrorMensaje, Vacio } from '../componentes/Estado'
import { useAuth } from '../context/AuthContext'
import { ESTADOS, dia, fechaHora, hora, pesos } from '../formato'

const POR_PAGINA = 10 // igual que PAGE_SIZE en Django

export default function ListaCitas() {
  const { usuario, cargando: cargandoSesion } = useAuth()
  // Los filtros viven en la URL: al recargar (F5) o compartir el enlace se conservan.
  const [params, setParams] = useSearchParams()
  const pagina = Number(params.get('page') ?? 1)
  const busqueda = params.get('search') ?? ''
  const estado = params.get('estado') ?? ''
  const orden = params.get('ordering') ?? ''

  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState('')
  const [texto, setTexto] = useState(busqueda)

  const cargar = useCallback(async () => {
    setError(null)
    setDatos(null)
    const consulta = new URLSearchParams({ page: pagina })
    if (busqueda) consulta.set('search', busqueda)
    if (estado) consulta.set('estado', estado)
    if (orden) consulta.set('ordering', orden)
    try {
      setDatos(await api(`/api/citas/?${consulta}`))
    } catch (e) {
      setError(e)
    }
  }, [pagina, busqueda, estado, orden])

  // Espera a que Firebase resuelva la sesión para que es_mio llegue bien.
  useEffect(() => {
    if (!cargandoSesion) cargar()
  }, [cargar, cargandoSesion, usuario])

  function cambiar(nuevos) {
    const p = new URLSearchParams(params)
    Object.entries(nuevos).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)))
    if (!('page' in nuevos)) p.delete('page') // un filtro nuevo vuelve a la página 1
    setParams(p)
  }

  async function borrar(cita) {
    if (!window.confirm(`¿Borrar la cita de ${cita.mascota_nombre}?`)) return
    setAviso('')
    try {
      await api(`/api/citas/${cita.id}/`, { method: 'DELETE' })
      cargar()
    } catch (e) {
      setAviso(e.message) // 401/403: mensaje claro y la lista sigue funcionando
    }
  }

  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.count / POR_PAGINA)) : 1

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Citas</h1>
        <Link to="/citas/nueva" className="boton">
          + Nueva cita
        </Link>
      </div>

      <form
        className="filtros"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          cambiar({ search: texto.trim() })
        }}
      >
        <label className="filtro-buscar">
          Buscar
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Motivo o mascota"
          />
        </label>
        <label className="filtro-estado">
          Estado
          <select value={estado} onChange={(e) => cambiar({ estado: e.target.value })}>
            <option value="">Todos</option>
            {Object.entries(ESTADOS).map(([valor, etiqueta]) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </select>
        </label>
        <label className="filtro-orden">
          Ordenar por
          <select value={orden} onChange={(e) => cambiar({ ordering: e.target.value })}>
            <option value="">Fecha (próximas primero)</option>
            <option value="-fecha_hora">Fecha (lejanas primero)</option>
            <option value="costo">Costo (menor a mayor)</option>
            <option value="-costo">Costo (mayor a menor)</option>
          </select>
        </label>
        <button type="submit" className="boton">
          Buscar
        </button>
      </form>

      {aviso && (
        <p className="aviso aviso-error" role="alert">
          {aviso}
        </p>
      )}

      {error ? (
        <ErrorMensaje error={error} alReintentar={cargar} />
      ) : !datos ? (
        <Cargando texto="Cargando citas…" />
      ) : datos.results.length === 0 ? (
        <Vacio titulo="Sin resultados" texto="Ninguna cita coincide con tu búsqueda." />
      ) : (
        <>
          <ul className="agenda">
            {datos.results.map((cita) => (
              <li key={cita.id} className={`cita cita-${cita.estado}`}>
                <time className="cita-hora" dateTime={cita.fecha_hora} title={fechaHora(cita.fecha_hora)}>
                  <span className="cita-reloj">{hora(cita.fecha_hora)}</span>
                  <span className="cita-dia">{dia(cita.fecha_hora)}</span>
                </time>
                <div className="cita-cuerpo">
                  <p className="cita-mascota">
                    <Link to={`/mascotas/${cita.mascota}/historial`}>{cita.mascota_nombre}</Link>
                  </p>
                  <p className="cita-motivo">
                    <Link to={`/citas/${cita.id}`}>{cita.motivo}</Link>
                  </p>
                  <p className="cita-pie">
                    <span className={`insignia insignia-${cita.estado}`}>{ESTADOS[cita.estado]}</span>
                    <span className="nota">Creada por {cita.creado_por_nombre ?? 'otra persona'}</span>
                  </p>
                </div>
                <div className="cita-lado">
                  <p className="cita-costo">{pesos(cita.costo)}</p>
                  {cita.es_mio ? (
                    <div className="acciones">
                      <Link to={`/citas/${cita.id}/editar`} className="boton boton-secundario boton-chico">
                        Editar
                      </Link>
                      <button
                        type="button"
                        className="boton boton-peligro boton-chico"
                        onClick={() => borrar(cita)}
                      >
                        Borrar
                      </button>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          <nav className="paginacion" aria-label="Paginación">
            <span>{datos.count === 1 ? '1 cita' : `${datos.count} citas`}</span>
            <div className="paginacion-controles">
              <button
                type="button"
                className="boton boton-secundario"
                disabled={!datos.previous}
                onClick={() => cambiar({ page: String(pagina - 1) })}
              >
                ‹ Anterior
              </button>
              <span>
                Página {pagina} de {totalPaginas}
              </span>
              <button
                type="button"
                className="boton boton-secundario"
                disabled={!datos.next}
                onClick={() => cambiar({ page: String(pagina + 1) })}
              >
                Siguiente ›
              </button>
            </div>
          </nav>
        </>
      )}
    </section>
  )
}