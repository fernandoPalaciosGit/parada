import { useState } from 'react'
import { enlaceLlamada, enlaceMensaje, guardar, valido, type Seguimiento as Datos } from '../datos'
import { Icono } from '../Iconos'
import { Panel } from './Panel'

type Props = { datos: Datos | null; alCerrar: () => void; alApagar: () => void; alGuardar: () => void; alRepetir?: () => void }

export function Seguimiento({ datos, alCerrar, alApagar, alGuardar, alRepetir }: Props) {
  return (
    <Panel titulo="Cuéntaselo a alguien" alCerrar={alCerrar}>
      {datos ? (
        // Enlace nativo: el móvil lo abre siempre y ya pide confirmar antes de marcar.
        <a className="boton verde" href={enlaceLlamada(datos)} draggable={false}><Icono de="telefono" /> Llamar a mi seguimiento</a>
      ) : (
        <button type="button" className="boton verde" onClick={alGuardar}><Icono de="telefono" /> Añadir a mi seguimiento</button>
      )}
      <a className="boton tinta" href={enlaceMensaje(datos)} target="_blank" rel="noopener noreferrer" draggable={false}>
        <Icono de="mensaje" /> {datos ? 'Enviarle un mensaje' : 'Enviar un mensaje'}
      </a>
      <button type="button" className="boton suave" onClick={alApagar}><Icono de="apagar" /> Apagar el móvil</button>
      {alRepetir && <button type="button" className="enlace" onClick={alRepetir}>Sigue fuerte, otra vuelta</button>}
    </Panel>
  )
}

export function Guardar({ datos, alCerrar }: { datos: Datos | null; alCerrar: () => void }) {
  const [nombre, setNombre] = useState(datos?.nombre ?? '')
  const [telefono, setTelefono] = useState(datos?.telefono ?? '')
  const [aviso, setAviso] = useState('')
  return (
    <Panel titulo="Mi seguimiento" alCerrar={alCerrar} oscuro>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!valido(telefono)) return setAviso('Revisa el teléfono: faltan o sobran cifras.')
          if (!guardar({ nombre: nombre.trim(), telefono: telefono.trim() })) return setAviso('Este navegador no deja guardarlo.')
          alCerrar()
        }}
      >
        <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="off" /></label>
        <label>Teléfono<input value={telefono} onChange={(e) => { setTelefono(e.target.value); setAviso('') }} type="tel" inputMode="tel" autoComplete="off" /></label>
        <p className="nota" role="status">{aviso || 'Se queda en este móvil. No se envía a ningún sitio.'}</p>
        <button type="submit" className="boton claro">Guardar</button>
      </form>
    </Panel>
  )
}
