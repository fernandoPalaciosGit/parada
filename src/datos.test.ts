import { expect, it } from 'vitest'
import { enlaceLlamada, enlaceMensaje, internacional, valido } from './datos'

it('añade el prefijo de España a un número de nueve cifras', () => {
  expect(internacional('600 00 00 00')).toBe('+34600000000')
  expect(internacional('0044 20 7946 0000')).toBe('+442079460000')
})
it('rechaza lo que no es un teléfono', () => {
  expect(valido('hola')).toBe(false)
  expect(valido('600000000')).toBe(true)
})
it('prepara llamada y mensaje, y el mensaje funciona sin contacto', () => {
  const s = { nombre: 'Ana', telefono: '600000000' }
  expect(enlaceLlamada(s)).toBe('tel:+34600000000')
  expect(enlaceMensaje(s)).toContain('wa.me/34600000000?text=')
  expect(enlaceMensaje(null)).toContain('wa.me/?text=')
})
