import { useEffect, useState } from 'react'

type AvisoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let guardado: AvisoInstalar | null = null
const oyentes = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    guardado = e as AvisoInstalar
    oyentes.forEach((f) => f())
  })
  window.addEventListener('appinstalled', () => {
    guardado = null
    oyentes.forEach((f) => f())
  })
}

export const esApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const instalada = () =>
  (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

/** 'directa': un botón abre el diálogo del sistema. 'manual': iPhone, hay que guiar. */
export function useInstalacion() {
  const [, repintar] = useState(0)
  useEffect(() => {
    const f = () => repintar((n) => n + 1)
    oyentes.add(f)
    return () => void oyentes.delete(f)
  }, [])
  const modo = instalada() ? null : guardado ? 'directa' : esApple() ? 'manual' : null
  const instalar = async () => {
    const aviso = guardado
    if (!aviso) return
    guardado = null
    await aviso.prompt()
    await aviso.userChoice
    repintar((n) => n + 1)
  }
  return { modo, instalar } as const
}
