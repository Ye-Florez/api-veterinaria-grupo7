export function fechaHora(iso) {
  return new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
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