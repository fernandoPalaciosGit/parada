import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Icono } from '../Iconos'

/** Deslizar evita llamadas sin querer. Con teclado o lector de pantalla basta con activarlo. */
export function Deslizar({ texto, alCompletar }: { texto: string; alCompletar: () => void }) {
  const pista = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const opacidad = useTransform(x, [0, 120], [1, 0])
  const tope = () => (pista.current?.clientWidth ?? 300) - 76
  return (
    <div className="deslizar" ref={pista}>
      <motion.span style={{ opacity: opacidad }}>{texto}</motion.span>
      <motion.button
        type="button"
        aria-label={texto}
        style={{ x }}
        drag="x"
        dragConstraints={pista}
        dragElastic={0.03}
        dragMomentum={false}
        whileTap={{ scale: 1.06 }}
        onDragEnd={() => {
          const llega = x.get() > tope() * 0.75
          void animate(x, llega ? tope() : 0, { type: 'spring', stiffness: 420, damping: 32 })
          if (llega) {
            alCompletar()
            setTimeout(() => void animate(x, 0), 900)
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            alCompletar()
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) alCompletar()
          // Un toque no llama: enseña que hay que deslizar.
          else if (x.get() < 6) void animate(x, [0, 46, 0], { duration: 0.6 })
        }}
      >
        <Icono de="telefono" t={28} />
      </motion.button>
    </div>
  )
}
