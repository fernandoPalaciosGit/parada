import { useEffect, useRef, type RefObject } from 'react'
import { fondo, latido, pintarOjo, pintarOnda, TAPA } from './pintar'

export type Mando = { calma: number; pulsado: boolean; dedo: { x: number; y: number } | null
  /** Pulmón, de 0 a 1; null en reposo. */
  aire: number | null
  /** Ola de impulso, de 0 a 1. */
  ola: number
  /** Fuerza de la próxima onda que sale del dedo; se consume al pintarla. */
  onda: number
}

type Props = {
  mando: RefObject<Mando>
  /** Centro del ojo, en fracción del alto. */
  altura?: number
  /** Se llama en cada fotograma con los segundos transcurridos. */
  alPintar?: (dt: number) => void
  alLatir?: () => void
}

const quieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function Ojo({ mando, altura = 0.56, alPintar, alLatir }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const avisos = useRef({ alPintar, alLatir, altura })
  useEffect(() => {
    avisos.current = { alPintar, alLatir, altura }
  })

  useEffect(() => {
    const cv = lienzo.current
    const x = cv?.getContext('2d')
    if (!cv || !x) return
    let W = 0, H = 0, raf = 0, antes = 0, fase = 0, t = 0
    const pos = { x: 0, y: 0, vx: 0, vy: 0, alto: avisos.current.altura }
    const ondas: { x: number; y: number; vida: number; fuerza: number }[] = []
    let tamano = 1
    const medir = () => {
      const q = Math.min(devicePixelRatio || 1, 2)
      W = cv.clientWidth
      H = cv.clientHeight
      cv.width = W * q
      cv.height = H * q
      x.setTransform(q, 0, 0, q, 0, 0)
    }
    const ro = new ResizeObserver(medir)
    ro.observe(cv)
    medir()
    const pintar = (ahora: number) => {
      const dt = Math.min(0.25, antes ? (ahora - antes) / 1000 : 0)
      antes = ahora
      t += dt
      avisos.current.alPintar?.(dt)
      const { dedo, pulsado, aire, ola } = mando.current
      const c = Math.max(0, mando.current.calma - TAPA * ola)
      const anterior = fase
      fase = (fase + dt / (1.25 + 0.75 * c)) % 1
      if (anterior < 0.1 && fase >= 0.1) avisos.current.alLatir?.()

      pos.alto += (avisos.current.altura - pos.alto) * Math.min(1, dt * 5)
      const R = Math.min(W * 0.35, H * 0.168)
      const cx = W / 2
      const cy = H * pos.alto
      // El centro sigue al dedo con retraso y poco recorrido, como un ojo de verdad.
      let mx = 0, my = 0
      if (dedo && pulsado) {
        const d = Math.hypot(dedo.x - cx, dedo.y - cy) || 1
        const tope = Math.min(d * 0.45, R * 0.3)
        mx = ((dedo.x - cx) / d) * tope
        my = ((dedo.y - cy) / d) * tope
      }
      for (let i = 0; i < 2; i++) {
        const h = dt / 2
        pos.vx += ((mx - pos.x) * 60 - pos.vx * 13) * h
        pos.vy += ((my - pos.y) * 60 - pos.vy * 13) * h
        pos.x += pos.vx * h
        pos.y += pos.vy * h
      }
      const g = x.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, `rgb(${fondo(Math.max(0, c - 0.13)).map(Math.round).join()})`)
      g.addColorStop(1, `rgb(${fondo(c).map(Math.round).join()})`)
      x.fillStyle = g
      x.fillRect(0, 0, W, H)
      // En reposo manda el latido; al jugar, la respiración ocupa su lugar poco a poco.
      const hecho = mando.current.calma
      const meta = aire === null ? 1 : 0.95 + 0.2 * aire * Math.min(1, 0.45 + hecho * 2) + 0.1 * ola
      tamano += (meta - tamano) * Math.min(1, dt * 7)
      const golpe = (aire === null ? 0.085 : 0.075 * Math.max(0.12, 1 - hecho * 1.3) + 0.07 * ola) * latido(fase)
      const escala = quieto() ? 1 : tamano + golpe
      if (mando.current.onda) {
        ondas.push({ x: dedo?.x ?? cx, y: dedo?.y ?? cy, vida: 0, fuerza: mando.current.onda })
        mando.current.onda = 0
      }
      for (const o of ondas) {
        o.vida += dt / 2.6
        if (!quieto() && o.vida < 1) pintarOnda(x, o.x, o.y, o.vida, H * 0.75, c, o.fuerza)
      }
      if (ondas[0]?.vida >= 1) ondas.shift()
      pintarOjo(x, { cx, cy, R, calma: c, escala, dx: pos.x, dy: pos.y, t })
      raf = requestAnimationFrame(pintar)
    }
    raf = requestAnimationFrame(pintar)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [mando])

  return <canvas ref={lienzo} className="lienzo" aria-hidden="true" />
}
