import { boca, CENTRO, CORAZON, curva, despierto, entre, HOJAS, limite, OJOS, PETALOS, PIE, suave, TALLO, UNIDAD, type Punto } from './figura'

type RGB = readonly [number, number, number]
const css = (c: RGB, a = 1) => `rgba(${c.map(Math.round).join()},${a})`
const mezcla = (a: RGB, b: RGB, t: number): RGB => [entre(a[0], b[0], t), entre(a[1], b[1], t), entre(a[2], b[2], t)]

/** Berenjena en vez de negro: la misma tinta contrasta con la noche y con la mañana. */
const TINTA: RGB = [52, 18, 72]
const SOL: RGB = [255, 178, 24]
const CORAL: RGB = [255, 98, 72]
const ORQUIDEA: RGB = [206, 78, 190]
const HOJA: RGB = [58, 158, 84]
const COLORES = [SOL, CORAL, ORQUIDEA]

/** Un amanecer: del violeta frío de antes de que salga el sol a una mañana crema y melocotón. */
const PAPEL: readonly [RGB, RGB][] = [[[182, 170, 218], [255, 246, 218]], [[146, 131, 192], [255, 203, 170]]]
export const papel = (c: number, abajo = 0): RGB => mezcla(mezcla(...PAPEL[0], c), mezcla(...PAPEL[1], c), abajo)
export const papelCss = (c: number) => css(papel(c))
export const colorCifra = (c: number): RGB => (c < 0.5 ? mezcla([84, 16, 96], [140, 20, 96], c * 2) : mezcla([140, 20, 96], [178, 58, 20], c * 2 - 1))
export const cifraCss = (c: number) => css(colorCifra(c))

export type Trazo = {
  W: number; H: number; cx: number; cy: number; R: number
  calma: number; escala: number
  /** Golpe del corazón, de 0 a 1. */
  golpe: number
  /** Pulmón, de 0 a 1. */
  aire: number
  /** Rachas de impulso alrededor de la flor, de 0 a 1. */
  tension: number
  /** Cuánto se ha dibujado ya el logo, de 0 a 1. */
  dibujo: number
  dx: number; dy: number; t: number; quieto: boolean
  /** Solo la flor, sin lo que la rodea: para el icono. */
  sola?: boolean
}

type Pincel = { color: string; ancho: number; hasta?: number; desde?: number }

export function pintarFlor(x: CanvasRenderingContext2D, o: Trazo) {
  const { W, H, cx, cy, R, calma: c, t, tension, quieto } = o
  const k = (R / UNIDAD) * o.escala
  const nuevo = suave(c)
  const temblor = quieto ? 0 : 1.5 + 9 * tension
  // El trazo se redibuja ocho veces por segundo, como la animación hecha a mano.
  const pose = Math.floor(t * 8) * 1.7

  const trazar = (p: readonly Punto[], { color, ancho, hasta = 1, desde = 0 }: Pincel, semilla = 0, ruido = temblor) => {
    if (hasta <= desde) return
    const fin = hasta * (p.length - 1)
    x.strokeStyle = color
    x.lineWidth = ancho
    x.beginPath()
    for (let i = Math.floor(desde * (p.length - 1)); i < fin + 1 && i < p.length; i++) {
      const previo = p[Math.max(0, i - 1)]
      const u = Math.min(1, fin - i + 1)
      const px = entre(previo[0], p[i][0], u) + Math.sin(i * 0.5 + pose + semilla) * ruido
      const py = entre(previo[1], p[i][1], u) + Math.cos(i * 0.6 + pose * 1.3 + semilla) * ruido
      x.lineTo(px, py)
    }
    x.stroke()
  }
  const relleno = (p: readonly Punto[], color: string) => {
    x.fillStyle = color
    x.beginPath()
    for (const q of p) x.lineTo(...q)
    x.fill()
  }
  const mancha = (px: number, py: number, r: number, color: RGB, a: number, borde = 0.75) => {
    if (r <= 0 || a <= 0) return
    const g = x.createRadialGradient(px, py, 0, px, py, r)
    g.addColorStop(0, css(color, a * 0.55))
    g.addColorStop(borde, css(color, a))
    g.addColorStop(1, css(color, 0))
    x.fillStyle = g
    x.beginPath()
    x.arc(px, py, r, 0, Math.PI * 2)
    x.fill()
  }

  const fondo = x.createLinearGradient(0, 0, 0, H)
  fondo.addColorStop(0, papelCss(c))
  fondo.addColorStop(1, css(papel(c, 1)))
  x.fillStyle = fondo
  x.fillRect(0, 0, W, H)
  x.save()
  x.lineCap = x.lineJoin = 'round'
  // El sol sale detrás de la flor.
  mancha(cx, cy, R * (1.7 + 0.5 * c), mezcla([226, 214, 246], [255, 222, 120], c), 0.45 + 0.3 * c, 0.2)

  x.globalCompositeOperation = 'multiply'
  if (!o.sola) {
    enredaderas()
    rachas()
  }

  x.translate(cx, cy)
  x.scale(k, k)
  x.rotate(quieto ? 0 : Math.sin(t * 0.9) * 0.018 + (o.dx / R) * 0.12)
  x.translate(-CENTRO[0], -CENTRO[1])
  // El rostro mira al dedo; los pétalos lo acompañan menos y eso da volumen.
  const vx = o.dx / k
  const vy = o.dy / k

  // Empieza cabizbaja, sin llegar a triste, y se yergue en los primeros números. La ola la vuelve a encoger un poco.
  const pesar = limite(1 - suave(c / 0.4) + 0.5 * tension * c)

  tallo()
  // La cabeza se inclina desde el cuello, donde el corazón se une al tallo.
  const cuello = curva(TALLO, nuevo, 1)[0]
  x.translate(cuello[0], cuello[1])
  x.rotate(-0.13 * pesar)
  x.translate(-cuello[0], -cuello[1])
  PETALOS.forEach((_, i) => petalo(i))
  corazon()
  polen()
  x.restore()

  function tallo() {
    const p = curva(TALLO, nuevo)
    const visto = limite(o.dibujo * 3) * (p.length - 1)
    const lazo = suave((c - 0.12) / 0.3)
    x.globalCompositeOperation = 'source-over'
    for (let i = 1; i <= visto; i++) trazar([p[i - 1], p[i]], { color: css(TINTA), ancho: entre(56, 24, nuevo) * (1 - 0.85 * (i / p.length) ** 3) }, 0, 0)
    // La savia: el tallo reverdece por dentro nada más empezar.
    trazar(p, { color: css([108, 200, 104]), ancho: 11, hasta: 0.86 * suave(c * 7) }, 0, 0)
    x.globalCompositeOperation = 'multiply'
    ;[HOJA, HOJA, CORAL].forEach((color, n) => trazar(p.map(([a, b]): Punto => [a + (n - 1) * 26, b]), { color: css(color, 0.8), ancho: 11, hasta: suave(c * 6 - n * 0.4) }, n))
    HOJAS.forEach((h, n) => {
      const hoja = curva(h, lazo).map(([a, b]): Punto => [a, b + Math.abs(a - 692) * 0.3 * pesar * (1 - lazo)])
      if (lazo > 0) {
        x.globalCompositeOperation = 'source-over'
        const flor = n ? CORAL : ORQUIDEA
        const color = lazo < 0.5 ? mezcla(HOJA, SOL, lazo * 2) : mezcla(SOL, flor, lazo * 2 - 1)
        relleno(hoja, css([255, 250, 236], Math.min(1, lazo * 4)))
        x.globalCompositeOperation = 'multiply'
        relleno(hoja, css(color, 0.8 * Math.min(1, lazo * 4)))
      }
      trazar(hoja, { color: css(TINTA), ancho: entre(17, 13, lazo), hasta: limite(o.dibujo * 3 - 0.8) }, n)
      COLORES.slice(0, 2).forEach((color, m) => trazar(hoja.map(([a, b]): Punto => [a + (m ? 12 : -12), b + 14]), { color: css(color, 0.8), ancho: 11, hasta: lazo }, n + m))
    })
  }

  function petalo(i: number) {
    const [a, b] = PETALOS[i]
    const p = despierto(i, c)
    const s = suave(p)
    // Al despertar da un salto y se posa; con cada respiración, los diez se abren un poco.
    const brinco = quieto ? 1 : 1 + 0.2 * Math.sin(Math.PI * p) * (1 - p * 0.4)
    const abre = 1 - 0.035 * pesar + 0.05 * o.aire - 0.07 * tension * c
    const px = CENTRO[0] + (entre(a[0], b[0], s) - CENTRO[0]) * abre * (1 + (brinco - 1) * 0.35) + vx * 0.25
    const py = CENTRO[1] + (entre(a[1], b[1], s) - CENTRO[1]) * abre * (1 + (brinco - 1) * 0.35) + vy * 0.25
    const rx = entre(a[2], b[2], s) * brinco
    const ry = entre(a[3], b[3], s) * brinco
    const giro = a[4] * (1 - s)
    const fuera = Math.atan2(py - CENTRO[1], px - CENTRO[0])
    const anillo = (escala: number, ox = 0, oy = 0, inicio = fuera, vuelta = Math.PI * 2) =>
      Array.from({ length: 41 }, (_, n): Punto => {
        const w = inicio - giro + (n / 40) * vuelta
        const u = Math.cos(w) * rx * escala
        const v = Math.sin(w) * ry * escala
        return [px + ox + u * Math.cos(giro) - v * Math.sin(giro), py + oy + u * Math.sin(giro) + v * Math.cos(giro)]
      })
    if (s > 0) {
      const color = COLORES[i % 3]
      // Primero papel limpio y encima el color: así brilla también sobre el violeta.
      x.globalCompositeOperation = 'source-over'
      relleno(anillo(0.99 * s), css([255, 250, 236], 0.95))
      x.globalCompositeOperation = 'multiply'
      relleno(anillo(0.99 * s), css(color, 0.72))
      mancha(px + rx * 0.2, py + ry * 0.35, rx * 0.8 * s, color, 0.35 * s, 0.4)
      COLORES.forEach((tono, n) => {
        const w = n * 2.1 + i + (quieto ? 0 : t * 0.35 * (i % 2 ? 1 : -1))
        const lejos = 14 + 40 * (1 - s)
        trazar(anillo(1.02 + n * 0.045, Math.cos(w) * lejos, Math.sin(w) * lejos, w, Math.PI * 2.25), { color: css(tono, 0.85), ancho: 12, hasta: limite(p * 1.5 - n * 0.2) }, i + n)
      })
      x.globalCompositeOperation = 'source-over'
      trazar(anillo(0.58, 0, 0, -2.7 + (quieto ? 0 : Math.sin(t * 0.7 + i) * 0.25), 1.3), { color: css([255, 252, 240], 0.95), ancho: 19, hasta: limite(p * 2 - 1) }, i, temblor * 0.4)
      x.globalCompositeOperation = 'multiply'
    }
    trazar(anillo(1), { color: css(TINTA), ancho: entre(23, 12, s), hasta: limite(o.dibujo * 2.6 - 0.7 - i * 0.09) }, i)
  }

  function corazon() {
    const late = quieto ? 1 : 1 + 0.045 * o.golpe
    const centrar = (p: Punto[], arrastre: number) => p.map(([a, b]): Punto => [CENTRO[0] + (a - CENTRO[0]) * late + vx * arrastre, 720 + (b - 720) * late + vy * arrastre])
    const p = centrar(curva(CORAZON, nuevo), 0.35)
    const forma = () => {
      x.beginPath()
      for (const q of p) x.lineTo(...q)
      x.closePath()
    }
    // El papel tapa los pétalos por detrás; mientras se dibuja, entra con el trazo.
    x.globalCompositeOperation = 'source-over'
    x.fillStyle = css(mezcla(papel(c, 0.4), [255, 252, 242], 0.35 + 0.5 * c), limite(o.dibujo * 3 - 0.6))
    forma()
    x.fill()
    x.globalCompositeOperation = 'multiply'
    x.save()
    forma()
    x.clip()
    const rubor = (1 - c) * 0.2 * o.golpe + 0.26 * tension
    mancha(760 + vx * 0.35, 800, 620, CORAL, rubor, 0.3)
    mancha(500, 780, 260 * nuevo, CORAL, 0.45 * nuevo, 0.2)
    mancha(1020, 780, 260 * nuevo, CORAL, 0.45 * nuevo, 0.2)
    x.restore()
    COLORES.forEach((color, n) => {
      const d = (n - 1) * 16 + (n === 1 ? 9 : 0)
      trazar(p.map(([a, b]): Punto => [a + d, b + 10 - n * 9]), { color: css(color, 0.8), ancho: 13, hasta: suave(c * 2.4 - 0.25 - n * 0.35) }, n)
    })
    trazar(p, { color: css(TINTA), ancho: entre(25, 17, nuevo), hasta: limite(o.dibujo * 2.4 - 0.4) }, 1)

    const labios = centrar(boca(limite(suave(c * 1.15) * (1 - 0.7 * tension) + 0.08 * o.aire * nuevo)), 0.8)
    trazar(labios.map(([a, b]): Punto => [a + 10, b - 26]), { color: css(CORAL, 0.85), ancho: 14, hasta: suave(c * 3 - 1.5) }, 3)
    trazar(labios.map(([a, b]): Punto => [a - 4, b + 20]), { color: css(SOL, 0.95), ancho: 13, hasta: suave(c * 3 - 1.8) }, 4)
    trazar(labios, { color: css(TINTA), ancho: entre(29, 20, nuevo), hasta: limite(o.dibujo * 4 - 3) }, 2)
    OJOS.forEach((ojo, n) => {
      const q = centrar(curva([ojo, ojo], 0), 0.8)
      trazar(q, { color: css(TINTA), ancho: 20, hasta: suave(c * 6 - 1.9 - n * 0.3) }, n)
      trazar(q.map(([a, b]): Punto => [a + 5, b + 20]), { color: css(ORQUIDEA, 0.7), ancho: 10, hasta: suave(c * 6 - 2.6 - n * 0.3) }, n)
    })
  }

  /** Circulitos de rotulador que suben desde la flor cuando la calma ya manda. */
  function polen() {
    const hay = suave((c - 0.55) / 0.35)
    if (!hay || quieto) return
    for (let i = 0; i < 14; i++) {
      const vida = (t * 0.055 + i * 0.618) % 1
      const w = i * 2.4
      const r = 420 + vida * 560
      const px = CENTRO[0] + Math.cos(w) * r + Math.sin(t * 0.8 + i) * 40
      const py = CENTRO[1] + Math.sin(w) * r * 0.75 - vida * 260
      x.strokeStyle = css(COLORES[i % 3], hay * Math.sin(Math.PI * vida))
      x.lineWidth = 9
      x.beginPath()
      x.arc(px, py, 12 + (i % 4) * 7, t + i, t + i + 5.6)
      x.stroke()
    }
  }

  /** El impulso son trazos secos que aprietan la flor; con la calma se vuelven olas de color. */
  function rachas() {
    const olas = suave((c - 0.45) / 0.4)
    for (let i = 0; i < 14; i++) {
      const lado = i % 2 ? 1 : -1
      const w = -0.8 + Math.floor(i / 2) * 0.3
      const onda = (r: number, largo: number, amplitud: number) =>
        Array.from({ length: 19 }, (_, n): Punto => {
          const u = n / 18
          const v = r + Math.sin(u * 5 + i + (quieto ? 0 : t * 1.1)) * amplitud
          const g = w + (u - 0.5) * largo
          return [cx + lado * Math.cos(g) * v * R, cy + Math.sin(g) * v * R]
        })
      if (tension > 0.02) {
        const v = quieto ? 0.4 : (t * 0.9 + i * 0.37) % 1
        x.setLineDash([R * 0.05, R * 0.045, R * 0.015, R * 0.05])
        trazar(onda(1.75 - v * 0.55, 0.42, 0.05), { color: css(TINTA, 0.8 * tension * Math.sin(Math.PI * v)), ancho: R * 0.03 }, i, 0)
        x.setLineDash([])
      }
      if (olas > 0) trazar(onda(1.2 + (i % 3) * 0.08, 0.36, 0.045), { color: css(COLORES[i % 3], 0.6), ancho: R * 0.018, hasta: suave(olas * 1.6 - i * 0.045) }, i, 0)
    }
  }

  /** Dos enredaderas nacen del pie del tallo y suben por los bordes: enmarcan los textos sin pisarlos. */
  function enredaderas() {
    const crece = suave((c - 0.4) / 0.55)
    if (!crece) return
    const pie: Punto = [cx + (PIE[0] - CENTRO[0]) * k, cy + (PIE[1] - CENTRO[1]) * k]
    const margen = Math.max(20, W / 2 - R * 1.75)
    const techo = H * 0.09
    for (const lado of [-1, 1]) {
      const borde = lado < 0 ? margen : W - margen
      const giro: Punto[] = [pie, [entre(pie[0], borde, 0.35), pie[1] + R * 0.45], [entre(pie[0], borde, 0.95), pie[1] + R * 0.5], [borde, pie[1] - R * 0.35]]
      const p = curva([giro, giro], 0, 40)
      const largo = pie[1] - R * 0.35 - techo
      for (let n = 1; n <= 400; n++) {
        const v = n / 400
        let px = borde + Math.sin(v * 9 + (quieto ? 0 : t * 0.6) + lado) * 6 * Math.min(1, v * 6)
        let py = pie[1] - R * 0.35 - v * largo
        for (const [donde, r] of [[0.1, 14], [0.66, 13], [0.9, 10]]) {
          const f = Math.PI * 2 * suave((v - donde) / 0.055 + 0.5)
          px -= lado * r * (1 - Math.cos(f))
          py += r * Math.sin(f)
        }
        p.push([px, py])
      }
      trazar(p.map(([a, b]): Punto => [a + 4, b + 3]), { color: css(HOJA, 0.95), ancho: 3.4, hasta: limite(crece * 1.05) }, 0, 0)
      trazar(p, { color: css(TINTA, 0.75), ancho: 2.4, hasta: limite(crece * 1.05 - 0.05) }, 0, 0)
      ;[0.34, 0.62, 0.82, 1].forEach((donde, n) => {
        const brota = suave((crece - donde * 0.955) / 0.045)
        if (brota) florecilla(p[Math.round(donde * (p.length - 1))], (n % 2 ? 6 : 7.5) * brota * (quieto ? 1 : 1 + 0.1 * Math.sin(t * 1.3 + n)), n + (lado > 0 ? 1 : 0))
      })
    }
  }

  function florecilla([px, py]: Punto, r: number, n: number) {
    for (let i = 0; i < 6; i++) {
      const w = (i / 6) * Math.PI * 2 + (quieto ? 0 : t * 0.25)
      const [ax, ay] = [px + Math.cos(w) * r, py + Math.sin(w) * r]
      x.fillStyle = css(COLORES[n % 3], 0.65)
      x.strokeStyle = css(COLORES[n % 3])
      x.lineWidth = 1.8
      x.beginPath()
      x.arc(ax, ay, r * 0.55, 0, Math.PI * 2)
      x.fill()
      x.stroke()
    }
    x.fillStyle = css(TINTA)
    x.beginPath()
    x.arc(px, py, r * 0.3, 0, Math.PI * 2)
    x.fill()
  }
}

/** Al tocar salen del dedo tres aros de rotulador, uno por color. */
export function pintarAros(x: CanvasRenderingContext2D, px: number, py: number, vida: number, alcance: number, fuerza: number) {
  COLORES.forEach((color, n) => {
    const v = limite(vida * 1.3 - n * 0.1)
    if (!v) return
    x.strokeStyle = css(color, Math.min(1, fuerza * 1.3) * (1 - v) ** 1.5)
    x.lineWidth = 2 + 5 * (1 - v)
    x.beginPath()
    x.arc(px, py, alcance * (1 - (1 - v) ** 2.2), 0, Math.PI * 2)
    x.stroke()
  })
}
