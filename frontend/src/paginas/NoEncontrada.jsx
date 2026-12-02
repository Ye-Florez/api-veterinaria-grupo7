import { Link } from 'react-router'

export default function NoEncontrada() {
  return (
    <section className="estado">
      <p className="estado-titulo">Página no encontrada</p>
      <Link to="/">Volver a las citas</Link>
    </section>
  )
}