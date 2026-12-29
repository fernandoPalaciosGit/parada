const CAMBIOS = [
  ['content="index, follow, max-image-preview:large, max-snippet:-1"', 'content="noindex, follow"'],
  ['property="og:title" content="Parada"', 'property="og:title" content="Te regalo una pausa"'],
  ['property="og:description" content="Mantén pulsado, respira y llama a alguien."', 'property="og:description" content="Mantén pulsado y respira."'],
  ['property="og:url" content="https://parada.estoyenello.app/"', 'property="og:url" content="https://parada.estoyenello.app/petalo"'],
  ['property="og:image" content="https://parada.estoyenello.app/icono-180.png"', 'property="og:image" content="https://parada.estoyenello.app/petalo.jpg"'],
  ['property="og:image:type" content="image/png"', 'property="og:image:type" content="image/jpeg"'],
  ['property="og:image:width" content="180"', 'property="og:image:width" content="1200"'],
  ['property="og:image:height" content="180"', 'property="og:image:height" content="630"'],
  ['name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"'],
] as const

/** La misma página con otra vista previa: es lo que recibe quien abre un pétalo regalado. */
export const paginaPetalo = (html: string) =>
  CAMBIOS.reduce((h, [de, a]) => {
    if (!h.includes(de)) throw new Error(`index.html ya no contiene: ${de}`)
    return h.replace(de, a)
  }, html)
