import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import type { Modo } from './datos'
import { CORAZON, PETALOS } from './flor/figura'

const [p, ...resto] = CORAZON[0]
const corazon = `M${p.join()}C${resto.map((q) => q.join()).join(' ')}`

const Flor = () => (
  <svg className="mini-flor" viewBox="-40 0 1600 1330" width="36" height="30" fill="none" stroke="currentColor" strokeWidth="70" strokeLinecap="round" aria-hidden="true">
    {PETALOS.map(([[x, y, rx, ry, giro]], i) => <ellipse key={i} className="petalo" style={{ animationDelay: `${i * 0.22}s`, '--color': ['#ffb218', '#ff6248', '#ce4ebe'][i % 3] } as CSSProperties} rx={rx} ry={ry} transform={`translate(${x} ${y}) rotate(${(giro * 180) / Math.PI})`} />)}
    <path className="late" d={corazon} fill="#fff6e4" />
  </svg>
)
const Ojo = () => (
  <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
    <circle cx="14" cy="14" r="13" fill="#5a0c06" />
    <circle className="late" cx="14" cy="14" r="9" fill="#d8240e" />
    <g className="mirada">
      <circle cx="14" cy="14" r="4" fill="#ff8a3c" />
      <circle cx="14" cy="14" r="1.8" fill="#fff3d0" />
    </g>
  </svg>
)

/** Cinta de la esquina: enseña la otra modalidad, viva, y cambia a ella. */
export function Cinta({ modo, alCambiar }: { modo: Modo; alCambiar: () => void }) {
  return (
    <motion.button
      type="button"
      className={`cinta a-${modo === 'ojo' ? 'flor' : 'ojo'}`}
      aria-label={modo === 'ojo' ? 'Cambiar a la flor' : 'Cambiar al ojo'}
      initial={{ x: 90, y: -90 }}
      animate={{ x: 0, y: 0 }}
      exit={{ x: 90, y: -90 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      whileTap={{ x: 5, y: -5 }}
      onClick={alCambiar}
    >
      <span className="tela"><span className="reflejo" /><span className="dibujo">{modo === 'ojo' ? <Flor /> : <Ojo />}</span></span>
    </motion.button>
  )
}
