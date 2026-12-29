export type Envio = 'enviada' | 'copiada' | 'cancelada' | 'fallo'

/** Abre el menú de compartir del móvil. Hay que llamarla dentro del toque: si no, el navegador la rechaza. */
export async function enviar(datos: { title: string; text: string; url: string }): Promise<Envio> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(datos)
      return 'enviada'
    } catch (e) {
      return e instanceof Error && e.name === 'AbortError' ? 'cancelada' : 'fallo'
    }
  }
  try {
    await navigator.clipboard.writeText(`${datos.text} ${datos.url}`)
    return 'copiada'
  } catch {
    return 'fallo'
  }
}

export const APP = { title: 'Parada', text: 'Mantén pulsado el botón y respira.', url: 'https://parada.estoyenello.app/' }
/** La dirección del pétalo tiene su propia vista previa (ver petalo.ts) y abre la misma app. */
export const petalo = () => ({ title: 'Te regalo una pausa', text: 'Te regalo una pausa. Mantén pulsado y respira.', url: `${location.origin}/petalo` })
