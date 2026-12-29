export type Punto = readonly [number, number]
/** x, y, radio horizontal, radio vertical y giro. */
type Petalo = readonly [number, number, number, number, number]

/** Todo se mide en las unidades del dibujo original: el centro de la flor y cuántas unidades caben en su radio. */
export const CENTRO: Punto = [760, 650]
export const UNIDAD = 700
/** Donde acaba el tallo y nacen las enredaderas. */
export const PIE: Punto = [760, 1690]

/**
 * Los diez pétalos del logo y, al lado, su lugar en la flor fantástica de la pizarra.
 * Son diez, como los números de la cuenta: cada número despierta uno, desde el tallo hacia arriba.
 */
export const PETALOS: readonly (readonly [Petalo, Petalo])[] = [
  [[530, 1120, 170, 134, 0], [560, 1142, 150, 146, 0]],
  [[915, 1142, 155, 132, 0], [958, 1146, 148, 150, 0]],
  [[318, 932, 180, 128, 0.2], [345, 925, 150, 154, 0]],
  [[1165, 970, 168, 128, 0.12], [1175, 928, 152, 148, 0]],
  [[186, 660, 170, 138, 0.2], [222, 652, 150, 148, 0]],
  [[1346, 700, 156, 138, -0.25], [1297, 648, 148, 154, 0]],
  [[262, 384, 172, 150, 0.4], [276, 362, 152, 148, 0]],
  [[1350, 418, 166, 146, -0.45], [1244, 358, 150, 152, 0]],
  [[634, 246, 212, 204, 0.1], [560, 212, 154, 150, 0]],
  [[1062, 266, 210, 204, -0.1], [958, 210, 150, 154, 0]],
]

type Forma = readonly [readonly Punto[], readonly Punto[]]
/** Curvas de Bézier encadenadas: un punto inicial y tres más por tramo. */
export const CORAZON: Forma = [
  [[737, 695], [745, 560], [690, 440], [540, 428], [400, 415], [325, 520], [328, 640], [335, 800], [560, 960], [735, 1105], [960, 980], [1230, 800], [1238, 600], [1240, 490], [1160, 448], [1080, 450], [930, 460], [835, 570], [835, 695]],
  [[735, 610], [740, 470], [660, 330], [545, 330], [420, 330], [365, 450], [372, 580], [385, 790], [660, 960], [760, 1215], [860, 960], [1135, 790], [1148, 580], [1155, 450], [1100, 330], [975, 330], [860, 330], [780, 470], [785, 610]],
]
/** Con el impulso encima la boca es una línea sobria; la sonrisa del logo llega después. */
const SERIA: readonly Punto[] = [[640, 832], [710, 820], [850, 820], [926, 836]]
const SONRISA: Forma = [
  [[600, 758], [670, 895], [880, 900], [964, 776]],
  [[598, 680], [610, 975], [910, 975], [922, 680]],
]
export const OJOS: readonly (readonly Punto[])[] = [
  [[498, 590], [512, 520], [590, 512], [622, 572]],
  [[898, 572], [930, 512], [1008, 520], [1022, 590]],
]
export const TALLO: Forma = [
  [[735, 1105], [700, 1240], [680, 1420], [692, 1520], [700, 1590], [765, 1610], PIE],
  [[760, 1215], [752, 1300], [748, 1400], [758, 1480], [766, 1560], [770, 1620], PIE],
]
/** Las dos hojas del logo suben por el tallo y se anudan en el lazo de la pizarra. */
export const HOJAS: readonly Forma[] = [
  [
    [[680, 1515], [640, 1410], [500, 1405], [378, 1425], [440, 1530], [580, 1550], [680, 1515]],
    [[755, 1410], [660, 1270], [500, 1300], [520, 1400], [540, 1490], [670, 1470], [755, 1410]],
  ],
  [
    [[705, 1515], [760, 1420], [900, 1380], [1012, 1392], [960, 1500], [840, 1555], [705, 1515]],
    [[755, 1410], [850, 1270], [1010, 1300], [990, 1400], [970, 1490], [840, 1470], [755, 1410]],
  ],
]

export const entre = (a: number, b: number, t: number) => a + (b - a) * t
export const limite = (v: number) => Math.min(1, Math.max(0, v))
export const suave = (v: number) => limite(v) ** 2 * (3 - 2 * limite(v))

/** Puntos de la forma a medio camino entre el logo (0) y la pizarra (1). */
export function curva([a, b]: Forma, t: number, finura = 14): Punto[] {
  const p = a.map((q, i): Punto => [entre(q[0], b[i][0], t), entre(q[1], b[i][1], t)])
  const salida: Punto[] = [p[0]]
  for (let i = 0; i + 3 < p.length; i += 3) {
    for (let k = 1; k <= finura; k++) {
      const u = k / finura
      const v = 1 - u
      const eje = (n: 0 | 1) => v ** 3 * p[i][n] + 3 * v * v * u * p[i + 1][n] + 3 * v * u * u * p[i + 2][n] + u ** 3 * p[i + 3][n]
      salida.push([eje(0), eje(1)])
    }
  }
  return salida
}

/** De la boca seria (0) a la sonrisa del logo (0,4) y a la de la pizarra (1). */
export const boca = (animo: number) => (animo < 0.4 ? curva([SERIA, SONRISA[0]], animo / 0.4) : curva(SONRISA, (animo - 0.4) / 0.6))

/** Cuánto ha despertado el pétalo `i`, de 0 a 1, según la calma. */
export const despierto = (i: number, calma: number) => limite(calma * PETALOS.length - i)
