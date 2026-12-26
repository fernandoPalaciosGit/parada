const TRAZOS = {
  telefono: 'M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2',
  mensaje: 'M4 5h16v11H10l-5 4v-4H4z',
  apagar: 'M12 3v9M7 6.5a8 8 0 1 0 10 0',
  cerrar: 'M6 6l12 12M18 6 6 18',
  compartir: 'M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2',
  anadir: 'M4 4h16v16H4zM12 8v8M8 12h8',
  mas: 'M6 12h.01M12 12h.01M18 12h.01',
}
export function Icono({ de, t = 24 }: { de: keyof typeof TRAZOS; t?: number }) {
  return (
    <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={de === 'mas' ? 3.2 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRAZOS[de]} />
    </svg>
  )
}
