import { Route, Routes } from 'react-router'
import Encabezado from './componentes/Encabezado'
import RutaProtegida from './componentes/RutaProtegida'
import DetalleCita from './paginas/DetalleCita'
import FormularioCita from './paginas/FormularioCita'
import HistorialMascota from './paginas/HistorialMascota'
import ListaCitas from './paginas/ListaCitas'
import Login from './paginas/Login'
import NoEncontrada from './paginas/NoEncontrada'

export default function App() {
  return (
    <>
      <Encabezado />
      <main className="contenido">
        <Routes>
          <Route path="/" element={<ListaCitas />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/citas/nueva"
            element={
              <RutaProtegida>
                <FormularioCita />
              </RutaProtegida>
            }
          />
          <Route path="/citas/:id" element={<DetalleCita />} />
          <Route
            path="/citas/:id/editar"
            element={
              <RutaProtegida>
                <FormularioCita />
              </RutaProtegida>
            }
          />
          <Route path="/mascotas/:id/historial" element={<HistorialMascota />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </>
  )
}