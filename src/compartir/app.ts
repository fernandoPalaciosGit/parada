import type { Enlace } from './enviar'

export const APP: Enlace = { title: 'Parada', text: 'Mantén pulsado el botón y respira.', url: 'https://parada.estoyenello.app/' }
/** La dirección del pétalo tiene su propia vista previa (ver petalo.ts) y abre la misma app. */
export const petalo = (): Enlace => ({ title: 'Te regalo una pausa', text: 'Te regalo una pausa. Mantén pulsado y respira.', url: `${location.origin}/petalo` })
