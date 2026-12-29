import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'

beforeEach(() => {
  HTMLElement.prototype.setPointerCapture = vi.fn()
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null)
})
afterEach(() => {
  cleanup()
  localStorage.clear()
})

// `fireEvent` devuelve false cuando alguien cancela el evento.
it('cancela cada toque seguido en el botón, para que iOS no abra su lupa', () => {
  render(<App />)
  const zona = screen.getByLabelText('Mantén pulsado')
  for (const pointerId of [1, 2, 3]) {
    fireEvent.pointerDown(zona, { pointerId, pointerType: 'touch' })
    expect(fireEvent.touchStart(zona)).toBe(false)
    fireEvent.pointerUp(zona, { pointerId, pointerType: 'touch' })
  }
})

it('no cancela el toque de un lector de pantalla, que llega sin puntero', () => {
  render(<App />)
  expect(fireEvent.touchStart(screen.getByLabelText('Mantén pulsado'))).toBe(true)
})

it('la cinta cambia entre el ojo y la flor, y el móvil lo recuerda', () => {
  render(<App />)
  // La primera vez sale la flor.
  fireEvent.click(screen.getByLabelText('Cambiar al ojo'))
  expect(screen.getByLabelText('Cambiar a la flor')).toBeTruthy()
  expect(screen.getByText('Mantén pulsado')).toBeTruthy()
  cleanup()
  render(<App />)
  fireEvent.click(screen.getByLabelText('Cambiar a la flor'))
  cleanup()
  render(<App />)
  expect(screen.getByLabelText('Cambiar al ojo')).toBeTruthy()
})
