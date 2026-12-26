import { expect, it } from 'vitest'
import { colorNumero, contraste, fondo } from './pintar'

it('el número se lee sobre el fondo en toda la cuenta', () => {
  for (let c = 0; c <= 1; c += 0.01) expect(contraste(colorNumero(c), fondo(Math.max(0, c - 0.1))), `calma ${c.toFixed(2)}`).toBeGreaterThan(3)
})
