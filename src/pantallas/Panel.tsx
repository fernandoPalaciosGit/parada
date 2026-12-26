import { motion } from 'motion/react'
import { Children, useEffect, useRef, type ReactNode } from 'react'
import { Icono } from '../Iconos'

export function Panel({ titulo, alCerrar, oscuro, children }: { titulo: string; alCerrar: () => void; oscuro?: boolean; children: ReactNode }) {
  const cabeza = useRef<HTMLHeadingElement>(null)
  useEffect(() => cabeza.current?.focus({ preventScroll: true }), [])
  return (
    <motion.section
      className={oscuro ? 'panel oscuro' : 'panel'}
      role="dialog"
      aria-label={titulo}
      initial={{ y: '105%' }}
      animate={{ y: 0 }}
      exit={{ y: '105%' }}
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
      onKeyDown={(e) => e.key === 'Escape' && alCerrar()}
    >
      <header>
        <h2 ref={cabeza} tabIndex={-1}>{titulo}</h2>
        <button type="button" className="cerrar" aria-label="Cerrar" onClick={alCerrar}><Icono de="cerrar" /></button>
      </header>
      {/* El contenido llega en cascada, detrás del panel. */}
      {Children.toArray(children).map((hijo, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 + i * 0.04, type: 'spring', stiffness: 380, damping: 32 }}>{hijo}</motion.div>
      ))}
    </motion.section>
  )
}
