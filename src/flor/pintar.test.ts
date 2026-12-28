import { expect, it } from 'vitest'
import { calma, DURACIONES } from '../dominio/cuenta'
import { contraste } from '../ojo/pintar'
import { despierto, PETALOS } from './figura'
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
