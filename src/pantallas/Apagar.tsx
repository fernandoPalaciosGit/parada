import { motion } from 'motion/react'
import { esApple } from '../instalacion'
import { Panel } from './Panel'

/** Ninguna web puede apagar un teléfono: se enseña el gesto y lo hace la persona. */
export function Apagar({ alCerrar }: { alCerrar: () => void }) {
  const apple = esApple()
  const pulso = { opacity: [0.35, 1, 0.35] }
  const ritmo = { duration: 1.8, repeat: Infinity }
  return (
    <Panel titulo="Apagar el móvil" alCerrar={alCerrar}>
      <svg className="movil" viewBox="0 0 220 190" aria-hidden="true">
        <rect x="66" y="8" width="88" height="174" rx="17" fill="#12262b" />
        <rect x="71" y="13" width="78" height="164" rx="13" fill="#cee3de" />
        {apple && <motion.rect x="57" y="62" width="7" height="24" rx="3.5" fill="#d8402a" animate={pulso} transition={ritmo} />}
        <motion.rect x="156" y="62" width="7" height="36" rx="3.5" fill="#d8402a" animate={pulso} transition={ritmo} />
        {apple && <motion.path d="M22 74h26m-9-8 9 8-9 8" fill="none" stroke="#d8402a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" animate={pulso} transition={ritmo} />}
        <motion.path d="M198 80h-26m9-8-9 8 9 8" fill="none" stroke="#d8402a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" animate={pulso} transition={ritmo} />
      </svg>
      <p className="grande">{apple ? 'Mantén a la vez el botón lateral y uno de volumen. Después, desliza para apagar.' : 'Mantén el botón de encendido y toca «Apagar». Si no sale, mantenlo junto con el de subir volumen.'}</p>
      <p className="grande">Déjalo ahí y sal de la habitación.</p>
    </Panel>
  )
}
