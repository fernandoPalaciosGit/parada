/**
 * Segundos que dura cada número, del 10 al 1. Los pares cogen aire y los impares lo sueltan.
 * Los dos primeros van más rápido, para enganchar; después, respiraciones de 4 + 6 segundos.
 */
export const DURACIONES = [2.5, 3.5, 4, 6, 4, 6, 4, 6, 4, 6]
export const TOTAL = DURACIONES.reduce((a, b) => a + b, 0)
/** Margen al levantar el dedo antes de que la cuenta empiece a subir. */
export const MARGEN = 1.5
/** Segundos que tarda en subir un número con el dedo levantado. */
export const SUBIDA = 3

export type Cuenta = {
  /** Números ya recorridos, de 0 (en el 10) a 10 (terminado). */
  paso: number
  /** Segundos seguidos con el dedo levantado. */
  suelto: number
}

export const INICIO: Cuenta = { paso: 0, suelto: 0 }

export function avanzar(c: Cuenta, dt: number, pulsado: boolean): Cuenta {
  if (c.paso >= 10) return c
  if (pulsado) {
    let { paso } = c
    let queda = dt
    while (queda > 0 && paso < 10) {
      const i = Math.floor(paso)
      const falta = (i + 1 - paso) * DURACIONES[i]
      if (queda < falta) return { paso: paso + queda / DURACIONES[i], suelto: 0 }
      queda -= falta
      paso = i + 1
    }
    return { paso, suelto: 0 }
  }
  const suelto = c.suelto + dt
  const activo = Math.min(dt, Math.max(0, suelto - MARGEN))
  return { paso: Math.max(0, c.paso - activo / SUBIDA), suelto }
}

export const numero = (c: Cuenta) => Math.max(1, 10 - Math.floor(c.paso))
/** Tamaño de la cifra justo antes de cambiar. */
export const LEJOS = 0.72
/** Números en los que se pide coger aire: el 8, el 4 y el 2. En el 6 vuelve la ola. */
const cogeAire = (i: number) => i % 2 === 0 && i !== 0 && i !== 4
/**
 * Encoge a ritmo constante: una curva suave frenaría al final y parecería atascada.
 * Al coger aire se queda entera, porque el ojo crece y encoger lo contradiría.
 */
export const encogido = (c: Cuenta) => (cogeAire(Math.floor(c.paso)) ? 1 : 1 - (1 - LEJOS) * (terminada(c) ? 1 : c.paso % 1))
/** 0 = impulso, 1 = calma. */
export const calma = (c: Cuenta) => Math.min(1, c.paso / 10)
export const terminada = (c: Cuenta) => c.paso >= 10
export const subiendo = (c: Cuenta) => c.suelto > MARGEN && c.paso > 0

const suave = (t: number) => t * t * (3 - 2 * t)

/** Pulmón: 0 vacío, 1 lleno. Un número par lo llena y el impar siguiente lo vacía. */
export function aire(c: Cuenta) {
  if (terminada(c)) return 0
  const t = suave(c.paso % 1)
  return Math.floor(c.paso) % 2 === 0 ? t : 1 - t
}

/** A mitad de camino el impulso vuelve un momento: crece en el 6 y se va en el 5. */
export function ola(c: Cuenta) {
  const t = (c.paso - 4) / 2
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 2
}

export function frase(c: Cuenta, pulsado: boolean): string {
  if (terminada(c)) return ''
  if (!pulsado) return c.suelto > 0.35 ? 'Vuelve a pulsar' : ''
  const i = Math.floor(c.paso)
  if (i === 0) return 'Has parado'
  if (i === 1) return 'Quédate'
  if (i === 4) return 'Viene otra ola'
  if (i === 5) return 'Déjala pasar'
  return cogeAire(i) ? 'Coge aire' : 'Saca el aire'
}
