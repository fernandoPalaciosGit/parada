import { expect, it } from 'vitest'
import { calma, DURACIONES } from '../dominio/cuenta'
import { contraste } from '../ojo/pintar'
import { boca, despierto, PETALOS } from './figura'
import { colorCifra, papel } from './pintar'

it('la cifra se lee sobre el papel en toda la cuenta', () => {
  for (let c = 0; c <= 1; c += 0.01) expect(contraste(colorCifra(c), papel(c, 0.3)), `calma ${c.toFixed(2)}`).toBeGreaterThan(3)
})

it('cada número despierta un pétalo, y al terminar están los diez', () => {
  expect(PETALOS).toHaveLength(DURACIONES.length)
  for (let paso = 0; paso <= PETALOS.length; paso++) {
    const c = calma({ paso, suelto: 0 })
    expect(PETALOS.filter((_, i) => despierto(i, c) > 0.999)).toHaveLength(paso)
  }
})

it('la boca empieza sobria y la sonrisa crece con la calma', () => {
  // La y crece hacia abajo: cuanto más cuelga el centro respecto a las comisuras, más sonríe.
  const sonrisa = (animo: number) => {
    const p = boca(animo)
    return p[Math.floor(p.length / 2)][1] - p[0][1]
  }
  expect(sonrisa(0)).toBeLessThan(5)
  for (let a = 0.1; a <= 1; a += 0.1) expect(sonrisa(a)).toBeGreaterThan(sonrisa(a - 0.1))
})
