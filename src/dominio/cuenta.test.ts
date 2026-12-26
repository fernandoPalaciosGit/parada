import { describe, expect, it } from 'vitest'
import { aire, avanzar, calma, encogido, frase, INICIO, LEJOS, MARGEN, numero, ola, SUBIDA, terminada, TOTAL, type Cuenta } from './cuenta'

const correr = (c: Cuenta, segundos: number, pulsado: boolean) => {
  for (let i = 0; i < Math.round(segundos * 60); i++) c = avanzar(c, 1 / 60, pulsado)
  return c
}

describe('cuenta', () => {
  it('va del 10 al 1 y termina en calma', () => {
    expect(numero(INICIO)).toBe(10)
    const vistos = new Set<number>()
    let c = INICIO
    while (!terminada(c)) {
      vistos.add(numero(c))
      c = avanzar(c, 0.1, true)
    }
    expect([...vistos]).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
    expect(calma(c)).toBe(1)
  })
  it('dura el total previsto y los primeros números pasan antes', () => {
    expect(terminada(correr(INICIO, TOTAL - 0.5, true))).toBe(false)
    expect(terminada(correr(INICIO, TOTAL + 0.5, true))).toBe(true)
    expect(numero(correr(INICIO, 6.5, true))).toBe(8)
  })
  it('perdona un resbalón breve', () => {
    const c = correr(INICIO, 20, true)
    expect(correr(c, MARGEN - 0.1, false).paso).toBe(c.paso)
  })
  it('al soltar sube despacio, sin volver de golpe a 10', () => {
    const c = correr(INICIO, 30, true)
    const d = correr(c, MARGEN + SUBIDA, false)
    expect(c.paso - d.paso).toBeCloseTo(1, 1)
    expect(correr(c, 200, false).paso).toBe(0)
  })
  it('una vez terminada, soltar no la deshace', () => {
    const c = correr(INICIO, TOTAL + 1, true)
    expect(terminada(correr(c, 60, false))).toBe(true)
  })
  it('dura menos de un minuto', () => expect(TOTAL).toBeLessThan(50))
  it('llena el aire en los pares y lo vacía en los impares', () => {
    expect(aire({ paso: 2.99, suelto: 0 })).toBeGreaterThan(0.95)
    expect(aire({ paso: 3.99, suelto: 0 })).toBeLessThan(0.05)
  })
  it('la ola pasa sola a mitad de camino y nunca toca la cuenta', () => {
    expect(ola({ paso: 3.9, suelto: 0 })).toBe(0)
    expect(ola({ paso: 5, suelto: 0 })).toBeCloseTo(1)
    expect(ola({ paso: 6.1, suelto: 0 })).toBe(0)
  })
  it('no pide «soltar» el aire: podría entenderse como soltar el dedo', () => {
    for (let p = 0; p < 10; p += 0.1) expect(frase({ paso: p, suelto: 0 }, true)).not.toMatch(/suelta/i)
  })
})

describe('tamaño de la cifra', () => {
  const en = (paso: number) => encogido({ paso, suelto: 0 })
  it('nace entera y encoge siempre al mismo ritmo', () => {
    expect(en(3)).toBe(1)
    expect(en(3.25) - en(3.5)).toBeCloseTo(en(3.5) - en(3.75))
    expect(en(3.999)).toBeCloseTo(LEJOS, 2)
  })
  it('solo se queda entera mientras se coge aire', () => {
    for (let i = 0; i < 10; i++) {
      const c: Cuenta = { paso: i + 0.9, suelto: 0 }
      if (frase(c, true) === 'Coge aire') expect(encogido(c)).toBe(1)
      else expect(encogido(c)).toBeLessThan(0.8)
    }
  })
  it('vuelve a crecer si se suelta el dedo', () => {
    const c: Cuenta = { paso: 3.8, suelto: MARGEN }
    expect(encogido(avanzar(c, 0.5, false))).toBeGreaterThan(encogido(c))
  })
})
