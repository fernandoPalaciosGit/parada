type RGB = readonly [number, number, number]
const mezcla = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as unknown as RGB
const css = (c: RGB, a = 1) => `rgba(${c.map(Math.round).join()},${a})`
const tramo = (cs: readonly RGB[], t: number) => {
  const f = Math.min(0.9999, Math.max(0, t)) * (cs.length - 1)
  return mezcla(cs[Math.floor(f)], cs[Math.floor(f) + 1], f % 1)
}

const NIEBLA: RGB[] = [[5, 4, 4], [24, 42, 50], [88, 130, 138], [176, 208, 206], [206, 227, 222]]
/** Cuánta calma tapa la ola en su punto más alto. */
export const TAPA = 0.24
export const fondo = (c: number) => tramo(NIEBLA, c)
const NUMERO: RGB[] = [[240, 176, 156], [240, 200, 186], [222, 238, 236], [28, 66, 76], [40, 88, 98]]
const OSCURO: RGB = [8, 30, 36]
/** El número nace del rojo del ojo y acaba en el azul de la calma. Salta de claro a oscuro con el fondo. */
export const colorNumero = (c: number): RGB => (tintaOscura(c) ? mezcla(OSCURO, NUMERO[4], Math.max(0, (c - 0.65) / 0.35)) : tramo(NUMERO.slice(0, 3), Math.min(1, c / 0.5)))
export const numeroCss = (c: number) => css(colorNumero(c))
export const contraste = (a: RGB, b: RGB) => {
  const l = (x: RGB) => {
    const [r, g, z] = x.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * z
  }
  const [m, n] = [l(a), l(b)].sort((p, q) => q - p)
  return (m + 0.05) / (n + 0.05)
}
/** Cambia la tinta justo cuando la oscura pasa a leerse mejor que la clara. */
export function tintaOscura(c: number) {
  const b = fondo(Math.max(0, c - 0.08))
  return contraste(OSCURO, b) > contraste(NUMERO[2], b)
}
export const fondoCss = (c: number) => css(fondo(c))

const IRIS: RGB[] = [[196, 116, 92], [214, 176, 140], [206, 214, 190], [140, 184, 178], [92, 146, 154], [74, 124, 138]]
const BANDAS = 9
const LADO = 640
let bandas: HTMLCanvasElement[] | null = null

/** Las fibras del iris se dibujan una sola vez, en anillos, para que el móvil no trabaje de más. */
function crearBandas() {
  let semilla = 7
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647
  return Array.from({ length: BANDAS }, (_, b) => {
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = LADO
    const x = lienzo.getContext('2d')
    if (!x) return lienzo
    x.translate(LADO / 2, LADO / 2)
    x.lineCap = 'round'
    const R = LADO / 2
    for (let i = 0; i < 210; i++) {
      const t = (b + azar()) / BANDAS
      const w = azar() * Math.PI * 2
      const s = 0.26 + t * 0.68
      const e = Math.min(0.97, s + 0.06 + azar() * 0.16)
      const j = (azar() - 0.5) * 0.07
      x.globalAlpha = (0.25 + azar() * 0.5) * (1 - Math.max(0, e - 0.84) * 5)
      x.strokeStyle = css(tramo(IRIS, t))
      x.lineWidth = R * (0.005 + azar() * 0.008)
      x.beginPath()
      x.moveTo(Math.cos(w) * s * R, Math.sin(w) * s * R)
      x.quadraticCurveTo((Math.cos(w + j) * (s + e) * R) / 2, (Math.sin(w + j) * (s + e) * R) / 2, Math.cos(w) * e * R, Math.sin(w) * e * R)
      x.stroke()
    }
    return lienzo
  })
}

/** Latido: dos golpes por ciclo, como un corazón. `fase` va de 0 a 1. */
export const latido = (fase: number) => {
  const golpe = (a: number, w: number) => Math.exp(-(((fase - a) / w) ** 2))
  return golpe(0.12, 0.045) + 0.6 * golpe(0.3, 0.055)
}

export type Trazo = { cx: number; cy: number; R: number; calma: number; escala: number; dx: number; dy: number; t: number }

const ROJOS: [number, RGB, RGB, number][] = [
  [0, [255, 250, 222], [255, 240, 226], 1],
  [0.07, [255, 206, 84], [250, 214, 190], 1],
  [0.18, [255, 98, 26], [232, 150, 122], 1],
  [0.42, [226, 24, 10], [200, 74, 56], 1],
  [0.72, [142, 12, 5], [178, 100, 90], 0.97],
  [0.9, [70, 6, 3], [168, 150, 146], 0.8],
]

/** Onda de calma que nace donde está el dedo. */
export function pintarOnda(x: CanvasRenderingContext2D, px: number, py: number, vida: number, alcance: number, c: number, fuerza: number) {
  const r = alcance * (1 - (1 - vida) ** 2.2)
  if (r < 2) return
  const g = x.createRadialGradient(px, py, 0, px, py, r)
  const col = mezcla([255, 120, 90], [255, 255, 250], Math.min(1, c * 2))
  const f = fuerza * (1 - vida) ** 1.6
  for (const [p, k] of [[0, 0], [0.3, 0.35], [0.55, 1], [0.78, 0.4], [1, 0]]) g.addColorStop(p, css(col, f * k))
  x.fillStyle = g
  x.beginPath()
  x.arc(px, py, r, 0, Math.PI * 2)
  x.fill()
}

export function pintarOjo(x: CanvasRenderingContext2D, o: Trazo) {
  const { cx, cy, R, calma: c, t } = o
  const D = R * o.escala
  const circulo = (px: number, py: number, r: number, relleno: string | CanvasGradient) => {
    x.fillStyle = relleno
    x.beginPath()
    x.arc(px, py, r, 0, Math.PI * 2)
    x.fill()
  }
  const radial = (px: number, py: number, r: number, paradas: [number, string][]) => {
    const g = x.createRadialGradient(px, py, 0, px, py, r)
    for (const [p, col] of paradas) g.addColorStop(p, col)
    return g
  }

  const halo = mezcla([215, 28, 10], [255, 250, 240], Math.min(1, c * 1.2))
  const fuerza = 0.42 * (1 - c) + 0.45 * c
  circulo(cx, cy, D * 1.75, radial(cx, cy, D * 1.75, [[0, css(halo, fuerza)], [0.3, css(halo, fuerza)], [1, css(halo, 0)]]))

  // El iris aparece y luego se aclara: el ojo se vuelve niebla, no un objeto nuevo.
  if (c > 0.01) {
    bandas ??= crearBandas()
    const ix = cx + o.dx * 0.35
    const iy = cy + o.dy * 0.35
    const solidez = Math.min(1, c * 5) * (0.9 - 0.62 * Math.max(0, (c - 0.3) / 0.7))
    const borde = mezcla([24, 14, 13], [70, 116, 128], Math.min(1, c * 1.3))
    circulo(ix, iy, D, radial(ix, iy, D, [[0, css(mezcla([20, 12, 11], [96, 92, 94], c), solidez)], [0.7, css(borde, solidez * 0.95)], [1, css(borde, 0)]]))
    bandas.forEach((b, i) => {
      const visible = Math.min(1, Math.max(0, (c * 1.3 - i / BANDAS) * 4))
      if (!visible) return
      x.globalAlpha = visible * (1 - 0.3 * c)
      x.drawImage(b, ix - D, iy - D, D * 2, D * 2)
    })
    x.globalAlpha = 1
  }

  // El rojo se disipa, pero nunca desaparece del todo: queda una brasa.
  const r = D * (1 - 0.66 * c ** 0.85)
  const px = cx + o.dx
  const py = cy + o.dy
  const alfa = 1 - 0.25 * c
  circulo(px, py, r * (1 + 0.35 * c), radial(px, py, r * (1 + 0.35 * c), [
    ...ROJOS.map(([p, a, b, al]): [number, string] => [p * (1 - 0.18 * c), css(mezcla(a, b, c ** 0.9), al * alfa)]),
    [1, css(mezcla([40, 3, 2], [176, 200, 200], c), 0)],
  ]))

  // Jirones de niebla que se desprenden del borde rojo.
  const humo = Math.sin(Math.PI * Math.min(1, c * 1.05)) * 0.2
  if (humo > 0.01) {
    for (let i = 0; i < 7; i++) {
      const vida = (t * 0.07 + i / 7) % 1
      const w = i * 2.4 + Math.sin(t * 0.13 + i) * 0.5
      const d = r * (0.75 + vida * 0.95)
      const s = D * (0.22 + vida * 0.28)
      const jx = px + Math.cos(w) * d
      const jy = py + Math.sin(w) * d - vida * D * 0.18
      const col = mezcla([214, 70, 52], [206, 224, 222], Math.min(1, vida * 0.8 + c * 0.5))
      circulo(jx, jy, s, radial(jx, jy, s, [[0, css(col, humo * Math.sin(Math.PI * vida))], [1, css(col, 0)]]))
    }
  }

  // Brillo del cristal: se mueve al contrario que el dedo y da volumen.
  const bx = cx - o.dx * 0.25
  const by = cy - D * 0.56 - o.dy * 0.25
  x.save()
  x.translate(bx, by)
  x.scale(1, 0.38)
  circulo(0, 0, D * 0.5, radial(0, -D * 0.12, D * 0.5, [[0, `rgba(255,255,255,${0.3 - 0.12 * c})`], [1, 'rgba(255,255,255,0)']]))
  x.restore()
}
