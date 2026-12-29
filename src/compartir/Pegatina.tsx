import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { Icono } from '../Iconos'
import { Codigo } from './Codigo'
import { APP, enviar, type Envio } from './enviar'
import { abierta, apretada, avance, pintarSolapa, plegar, recorte, reposo, type P } from './pliegue'

const AVISOS: Partial<Record<Envio, string>> = { copiada: 'Enlace copiado', fallo: 'No se ha podido enviar. Enseña el código.' }
/** Muelles: el de la mano apenas rebota; el de volver, un poco. */
const MANO = [900, 60] as const
const SUELTA = [150, 19] as const

type Props = { pagina: RefObject<HTMLElement | null>; visible: boolean; alAbrir: (abierta: boolean) => void }

/** La app es una pegatina: su esquina gastada se levanta y debajo está el código para compartirla. */
export function Pegatina({ pagina, visible, alAbrir }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const debajo = useRef<HTMLElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const asa = useRef<HTMLButtonElement>(null)
  const [esta, setEsta] = useState(false)
  const [aviso, setAviso] = useState('')
  const mover = useRef<(a: (W: number, H: number) => P, muelle?: readonly [number, number]) => void>(() => {})
  const f = useRef({ W: 0, H: 0, p: [0, 0] as P, agarre: null as null | { id: number; x: number; y: number; p: P; lejos: number; ux: number; uy: number; v: number; t: number }, asomada: 0, abierta: false, visible: false })

  useEffect(() => {
    const cv = lienzo.current
    const x = cv?.getContext('2d')
    if (!cv || !x) return
    const e = f.current
    const v = [0, 0]
    let meta: (W: number, H: number) => P = (W, H) => [W, H]
    let [k, c] = SUELTA as readonly [number, number]
    let raf = 0
    let antes = 0
    const pintar = () => {
      const { W, H } = e
      x.clearRect(0, 0, W, H)
      const pl = plegar(W, H, e.p)
      if (pagina.current) pagina.current.style.clipPath = pl ? recorte(pl.queda) : ''
      if (debajo.current) debajo.current.style.visibility = pl ? 'visible' : 'hidden'
      if (!pl) return
      const lejos = Math.hypot(e.p[0] - W, e.p[1] - H)
      const flecha = Math.min(1, Math.max(0, (lejos - 95) / 40)) * Math.min(1, Math.max(0, (420 - lejos) / 160))
      pintarSolapa(x, W, H, pl, flecha)
    }
    const paso = (ahora: number) => {
      const dt = Math.min(0.032, antes ? (ahora - antes) / 1000 : 0.016)
      antes = ahora
      const m = meta(e.W, e.H)
      const p: [number, number] = [e.p[0], e.p[1]]
      for (let n = 0; n < 4; n++) {
        const h = dt / 4
        for (const i of [0, 1] as const) {
          v[i] += ((m[i] - p[i]) * k - v[i] * c) * h
          p[i] += v[i] * h
        }
      }
      const quieta = Math.hypot(m[0] - p[0], m[1] - p[1]) < 0.3 && Math.hypot(v[0], v[1]) < 3
      e.p = quieta ? m : p
      pintar()
      raf = quieta ? 0 : requestAnimationFrame(paso)
      if (quieta) antes = v[0] = v[1] = 0
    }
    mover.current = (a, muelle = SUELTA) => {
      meta = a
      ;[k, c] = muelle
      if (matchMedia('(prefers-reduced-motion: reduce)').matches && !e.agarre) {
        e.p = a(e.W, e.H)
        pintar()
      } else raf ||= requestAnimationFrame(paso)
    }
    const medir = () => {
      const q = Math.min(devicePixelRatio || 1, 2)
      e.W = cv.clientWidth
      e.H = cv.clientHeight
      cv.width = e.W * q
      cv.height = e.H * q
      x.setTransform(q, 0, 0, q, 0, 0)
      e.p = meta(e.W, e.H)
      pintar()
    }
    const ro = new ResizeObserver(medir)
    ro.observe(cv)
    medir()
    // De vez en cuando el aire la mueve: está viva, pero no pide atención.
    const aire = setInterval(() => {
      if (!e.visible || e.abierta || e.agarre || e.asomada || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      v[0] -= 130
      v[1] -= 110
      mover.current(reposo)
    }, 6000)
    const hoja = pagina.current
    return () => {
      clearInterval(aire)
      cancelAnimationFrame(raf)
      ro.disconnect()
      if (hoja) hoja.style.clipPath = ''
    }
  }, [pagina])

  useEffect(() => {
    f.current.visible = visible
    if (visible) mover.current(reposo)
    else mover.current((W, H) => [W, H])
  }, [visible])

  const poner = useCallback((si: boolean) => {
    clearTimeout(f.current.asomada)
    f.current.asomada = 0
    f.current.abierta = si
    setEsta(si)
    setAviso('')
    alAbrir(si)
    if (!si) asa.current?.focus({ preventScroll: true })
    mover.current(si ? abierta : reposo, si ? [70, 16] : [95, 16])
  }, [alAbrir])

  useEffect(() => {
    if (esta) titulo.current?.focus({ preventScroll: true })
  }, [esta])
  useEffect(() => () => clearTimeout(f.current.asomada), [])

  const soltar = (ev: PointerEvent) => {
    const e = f.current
    const a = e.agarre
    if (!a || ev.pointerId !== a.id) return
    e.agarre = null
    const rapido = ev.timeStamp - a.t < 90 ? a.v : 0
    if (a.lejos < 10) {
      if (ev.type !== 'pointerup') return mover.current(e.abierta ? abierta : reposo)
      // Un toque la deja asomada un momento; si se vuelve a tocar, se abre entera.
      if (e.abierta || e.asomada) return poner(!e.abierta)
      e.asomada = window.setTimeout(() => {
        e.asomada = 0
        if (!e.agarre && !e.abierta) mover.current(e.visible ? reposo : (W, H) => [W, H])
      }, 1800)
      return mover.current(apretada)
    }
    clearTimeout(e.asomada)
    e.asomada = 0
    const va = avance(e.W, e.H, e.p)
    poner(e.abierta ? va > 0.85 && rapido < 0.6 : va > 0.22 || rapido < -0.7)
  }

  const mandar = async () => {
    setAviso('')
    setAviso(AVISOS[await enviar(APP)] ?? '')
  }

  return (
    <>
      <section ref={debajo} className="debajo" style={{ visibility: 'hidden' }} inert={!esta} role="dialog" aria-label="Compartir Parada" onKeyDown={(ev) => ev.key === 'Escape' && poner(false)}>
        <button type="button" className="cerrar" aria-label="Cerrar" onClick={() => poner(false)}><Icono de="cerrar" /></button>
        <h2 ref={titulo} tabIndex={-1}>Enséñala</h2>
        <p>Que apunten con la cámara</p>
        <Codigo listo={esta} />
        <p className="direccion">parada.estoyenello.app</p>
        <button type="button" className="boton tinta" onClick={() => void mandar()}><Icono de="compartir" /> Enviarla a alguien</button>
        <p className="aviso" role="status">{aviso}</p>
      </section>
      <canvas ref={lienzo} className="solapa" aria-hidden="true" />
      {visible && (
        <button
          ref={asa}
          type="button"
          className={esta ? 'asa arriba-izquierda' : 'asa'}
          aria-label={esta ? 'Volver a pegar la app' : 'Compartir la app'}
          aria-expanded={esta}
          onPointerDown={(ev) => {
            const e = f.current
            if (e.agarre || (ev.pointerType === 'mouse' && ev.button)) return
            ev.currentTarget.setPointerCapture(ev.pointerId)
            const p = e.abierta ? e.p : apretada(e.W, e.H)
            e.agarre = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, p, lejos: 0, ux: ev.clientX, uy: ev.clientY, v: 0, t: ev.timeStamp }
            if (!e.abierta) mover.current(apretada, [420, 26])
          }}
          onPointerMove={(ev) => {
            const a = f.current.agarre
            if (!a || ev.pointerId !== a.id) return
            const dt = Math.max(1, ev.timeStamp - a.t)
            a.v = (ev.clientX - a.ux + ev.clientY - a.uy) / dt
            Object.assign(a, { ux: ev.clientX, uy: ev.clientY, t: ev.timeStamp })
            const dx = ev.clientX - a.x
            const dy = ev.clientY - a.y
            a.lejos = Math.max(a.lejos, Math.hypot(dx, dy))
            // La punta recorre más que el dedo: con medio gesto se ve casi todo el código.
            mover.current(() => [a.p[0] + dx * 1.3, a.p[1] + dy * 1.3], MANO)
          }}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          onLostPointerCapture={soltar}
          onClick={(ev) => ev.detail === 0 && poner(!esta)}
        />
      )}
    </>
  )
}
