import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { TOTAL } from './dominio/cuenta'

let pintar: (dt: number) => void = () => {}
vi.mock('./ojo/Ojo', () => ({
  Ojo: (p: { alPintar: (dt: number) => void }) => {
    pintar = p.alPintar
    return null
  },
}))

beforeEach(() => {
  vi.useFakeTimers()
  HTMLElement.prototype.setPointerCapture = vi.fn()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

for (const [aviso, soltar] of [['pointerup', fireEvent.pointerUp], ['lostpointercapture', fireEvent.lostPointerCapture]] as const) {
  it(`al soltar en «Ya puedes soltar» el panel sale sin espera (${aviso})`, () => {
    render(<App />)
    const zona = screen.getByLabelText('Mantén pulsado')
    fireEvent.pointerDown(zona, { pointerId: 1, pointerType: 'touch' })
    act(() => pintar(TOTAL + 1))
    expect(screen.getByText('Ya puedes soltar')).toBeTruthy()
    act(() => void vi.advanceTimersByTime(1000))
    expect(screen.queryByRole('dialog')).toBeNull()
    soltar(zona, { pointerId: 1, pointerType: 'touch' })
    act(() => pintar(0.016))
    act(() => void vi.advanceTimersByTime(1))
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
}
