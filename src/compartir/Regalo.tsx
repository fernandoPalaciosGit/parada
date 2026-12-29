import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { petalo } from './app'
import { enviar } from './enviar'

export const Petalo = ({ t = 84 }: { t?: number }) => (
  <svg width={t} height={t} viewBox="-48 -46 96 96" aria-hidden="true">
    <defs>
      <radialGradient id="petalo" cx=".38" cy=".34" r=".7">
        <stop stopColor="#ffb39c" />
        <stop offset="1" stopColor="#ff6248" />
      </radialGradient>
    </defs>
    <path d="M0 42C-20 34-46 6-40-20C-36-38-14-42 0-27C14-42 36-38 40-20C46 6 20 34 0 42Z" fill="url(#petalo)" stroke="#341248" strokeWidth="3" strokeLinejoin="round" />
    <path d="M0 33C-1 20-1 8 0-6M-3 24C-9 14-14 6-17-5M3 24C9 14 14 6 17-5" fill="none" stroke="#341248" strokeOpacity=".35" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M-31-14A14 14 0 0 1-18-28" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
)

/** Al acabar en calma, la flor suelta un pétalo: se lanza hacia arriba, o se toca, para enviárselo a alguien. */
export function Regalo({ alAcabar }: { alAcabar: () => void }) {
  const x = useMotionValue(70)
  const y = useMotionValue(-260)
  const giro = useMotionValue(50)
  const quieto = useReducedMotion()
  const [texto, setTexto] = useState('Lánzaselo a alguien')
  const dedo = useRef<{ id: number; x: number; y: number; t: number; uy: number; v: number } | null>(null)
  const ocupado = useRef(false)
  const despedida = useRef(0)
  const vivo = useRef(true)

  const posar = (tiempo = 0.9) => {
    if (quieto) return [x, y, giro].forEach((m) => m.set(0))
    animate(x, 0, { duration: tiempo, ease: 'easeInOut' })
    animate(y, 0, { duration: tiempo, ease: [0.3, 0, 0.5, 1] })
    animate(giro, [giro.get(), -24, 12, 0], { duration: tiempo * 1.3 })
  }
  useEffect(() => {
    vivo.current = true
    posar(1.7)
    return () => {
      vivo.current = false
      clearTimeout(despedida.current)
    }
    // Solo al salir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lanzar = async () => {
    if (ocupado.current) return
    ocupado.current = true
    // Primero el envío: el navegador solo lo admite dentro del gesto.
    const envio = enviar(petalo())
    if (!quieto) {
      animate(y, -innerHeight, { duration: 0.7, ease: 'easeIn' })
      animate(giro, giro.get() + 220, { duration: 0.7 })
    }
    const r = await envio
    ocupado.current = false
    if (r === 'enviada' || r === 'copiada') {
      setTexto(r === 'enviada' ? 'Ya va de camino' : 'Enlace copiado: pégalo donde quieras')
      if (vivo.current) despedida.current = window.setTimeout(alAcabar, 1800)
    } else {
      setTexto(r === 'cancelada' ? 'Lánzaselo a alguien' : 'Toca el pétalo para enviarlo')
      posar()
    }
  }

  return (
    <motion.div className="regalo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <motion.button
        type="button"
        className="petalo-suelto"
        aria-label="Regalar un pétalo a alguien"
        style={{ x, y, rotate: giro }}
        onPointerDown={(e) => {
          if (dedo.current || ocupado.current || (e.pointerType === 'mouse' && e.button)) return
          e.currentTarget.setPointerCapture(e.pointerId)
          for (const m of [x, y, giro]) m.stop()
          dedo.current = { id: e.pointerId, x: e.clientX - x.get(), y: e.clientY - y.get(), t: e.timeStamp, uy: e.clientY, v: 0 }
        }}
        onPointerMove={(e) => {
          const d = dedo.current
          if (d?.id !== e.pointerId) return
          d.v = (e.clientY - d.uy) / Math.max(1, e.timeStamp - d.t)
          d.uy = e.clientY
          d.t = e.timeStamp
          x.set(e.clientX - d.x)
          y.set(e.clientY - d.y)
          giro.set((e.clientX - d.x) / 6)
        }}
        onPointerUp={(e) => {
          if (dedo.current?.id !== e.pointerId) return
          const { v } = dedo.current
          dedo.current = null
          // Un toque corto también vale: es la salida para quien no puede lanzar.
          if (Math.hypot(x.get(), y.get()) < 8 || y.get() < -80 || v < -0.5) void lanzar()
          else posar(0.5)
        }}
        onPointerCancel={() => {
          dedo.current = null
          posar(0.5)
        }}
        onClick={(e) => e.detail === 0 && void lanzar()}
      >
        <Petalo />
      </motion.button>
      <p role="status">{texto}</p>
      <button type="button" className="enlace" onClick={alAcabar}>Ahora no</button>
    </motion.div>
  )
}
