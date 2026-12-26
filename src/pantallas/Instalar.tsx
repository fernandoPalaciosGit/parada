import { motion } from 'motion/react'
import { Icono } from '../Iconos'
import { Panel } from './Panel'

/** Guía para iPhone, donde ninguna página puede abrir el diálogo de instalación. */
export function Instalar({ alCerrar }: { alCerrar: () => void }) {
  const pasos = [
    ['compartir', 'Toca Compartir', 'Si no lo ves, está dentro de los tres puntos'],
    ['anadir', 'Añadir a pantalla de inicio', 'Puede estar más abajo, en «Ver más»'],
  ] as const
  return (
    <Panel titulo="Dos toques en Safari" alCerrar={alCerrar} oscuro>
      <ol className="pasos">
        {pasos.map(([icono, texto, ayuda], i) => (
          <motion.li key={icono} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.18 }}>
            <Icono de={icono} t={30} />
            <span><b>{texto}</b>{ayuda}</span>
          </motion.li>
        ))}
      </ol>
      <p className="nota">Después, ábrela siempre desde su icono.</p>
    </Panel>
  )
}
