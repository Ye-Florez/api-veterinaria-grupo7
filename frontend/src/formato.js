// Todas usan 'es-CO' y la zona horaria del navegador, para que la lista,
// el historial y el detalle muestren la misma hora.
export function fechaHora(iso) {
  return new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
}

// Solo la hora: "10:30 a. m."
export function hora(iso) {
  return new Date(iso).toLocaleTimeString('es-CO', { timeStyle: 'short' })
}

// Día corto: "mar, 9 dic". Con conAnio: "9 dic 2025" (para el historial, que abarca años).
export function dia(iso, { conAnio = false } = {}) {
  const opciones = conAnio
    ? { day: 'numeric', month: 'short', year: 'numeric' }
    : { weekday: 'short', day: 'numeric', month: 'short' }
  return new Date(iso).toLocaleDateString('es-CO', opciones)
}

export function pesos(valor) {
  return Number(valor).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  })
}

export const ESTADOS = {
  programada: 'Programada',
  atendida: 'Atendida',
  cancelada: 'Cancelada',
}