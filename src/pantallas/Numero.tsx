import { motion, useAnimationFrame, useReducedMotion } from 'motion/react'
import { useRef, type RefObject } from 'react'
import { calma, encogido, numero, type Cuenta } from '../dominio/cuenta'
import type { Modo } from '../datos'
import { cifraCss } from '../flor/pintar'
import { numeroCss } from '../ojo/pintar'

type Props = { n: number; sube: boolean; cuenta: RefObject<Cuenta>; modo: Modo }

/** La cifra se aleja sin pausa mientras dura, salvo al coger aire, y la siguiente vuelve a nacer a tamaño completo. */
export function Numero({ n, sube, cuenta, modo }: Props) {
  const cifra = useRef<HTMLSpanElement>(null)
  const quieto = useReducedMotion()
  useAnimationFrame(() => {
    // Al salir deja de seguir la cuenta y se deshace con el tamaño que tenía.
    if (!cifra.current || numero(cuenta.current) !== n) return
    const e = encogido(cuenta.current)
    if (quieto) cifra.current.style.opacity = String(e)
    else cifra.current.style.transform = `scale(${e})`
  })
  return (
    <motion.div
      className="numero"
      style={{ color: (modo === 'flor' ? cifraCss : numeroCss)(calma({ paso: 10 - n, suelto: 0 })) }}
      initial={{ opacity: 0, scale: 0.82, filter: 'blur(12px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.7, filter: 'blur(18px)' }}
      transition={{ duration: 0.9, ease: [0.22, 0.8, 0.3, 1] }}
    >
      <span ref={cifra} className="cifra">{n}</span>
      {sube && <motion.svg viewBox="0 0 24 24" initial={{ opacity: 0, y: 14 }} animate={{ opacity: [0, 0.8, 0], y: [14, 0, -10] }} transition={{ duration: 1.5, repeat: Infinity }} aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7" /></motion.svg>}
    </motion.div>
  )
}
