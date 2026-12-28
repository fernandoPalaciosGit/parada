const CLAVE = 'parada:seguimiento'
export type Seguimiento = { nombre: string; telefono: string }

export function leer(): Seguimiento | null {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    return d && typeof d.telefono === 'string' ? { nombre: String(d.nombre ?? ''), telefono: d.telefono } : null
  } catch {
    return null
  }
}
export function guardar(s: Seguimiento) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}

/** Sin prefijo se supone España, que es lo que espera quien escribe nueve cifras. */
export function internacional(telefono: string) {
  const limpio = telefono.replace(/[^\d+]/g, '').replace(/^00/, '+')
  if (limpio.startsWith('+')) return limpio
  return /^[6-9]\d{8}$/.test(limpio) ? `+34${limpio}` : limpio
}
export const valido = (telefono: string) => /^\+?\d{9,15}$/.test(internacional(telefono))
export const enlaceLlamada = (s: Seguimiento) => `tel:${internacional(s.telefono)}`
export function enlaceMensaje(s: Seguimiento | null) {
  const texto = encodeURIComponent('Estoy pasando un mal momento. ¿Me llamas cuando puedas?')
  const n = s ? internacional(s.telefono) : ''
  return `https://wa.me/${n.startsWith('+') ? n.slice(1) : ''}?text=${texto}`
}

const CLAVE_MODO = 'parada:modo'
export type Modo = 'ojo' | 'flor'
export function leerModo(): Modo {
  try {
    return localStorage.getItem(CLAVE_MODO) === 'ojo' ? 'ojo' : 'flor'
  } catch {
    return 'flor'
  }
}
export function guardarModo(m: Modo) {
  try {
    localStorage.setItem(CLAVE_MODO, m)
  } catch {
    // Sin almacenamiento, la elección dura lo que dure la visita.
  }
}
