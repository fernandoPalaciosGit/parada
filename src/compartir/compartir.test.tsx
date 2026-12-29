import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import jsQR from 'jsqr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import index from '../../index.html?raw'
import { App } from '../App'
import { TOTAL } from '../dominio/cuenta'
import { APP } from './app'
import { enviar } from './enviar'
import { paginaPetalo } from './petalo'
import { abierta, avance, plegar, reposo, viento } from './pliegue'
import { QR } from './qr'

let pintar: (dt: number) => void = () => {}
vi.mock('../ojo/Ojo', () => ({
  Ojo: (p: { alPintar: (dt: number) => void }) => {
    pintar = p.alPintar
    return null
  },
}))

const compartir = vi.fn<(d: ShareData) => Promise<void>>()
beforeEach(() => {
  HTMLElement.prototype.setPointerCapture = vi.fn()
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null)
  compartir.mockReset().mockResolvedValue()
  Object.defineProperty(navigator, 'share', { value: compartir, configurable: true })
})
afterEach(() => {
  cleanup()
  localStorage.clear()
})

const acabar = () => {
  const zona = screen.getByLabelText('Mantén pulsado')
  fireEvent.pointerDown(zona, { pointerId: 1, pointerType: 'touch' })
  act(() => pintar(TOTAL + 1))
  fireEvent.pointerUp(zona, { pointerId: 1, pointerType: 'touch' })
  act(() => pintar(0.016))
}

describe('la pegatina', () => {
  it('el código lleva a la app', () => {
    const u = 4
    const lado = (QR.length + 8) * u
    const px = new Uint8ClampedArray(lado * lado * 4).fill(255)
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) if (QR[Math.floor(y / u) - 4]?.[Math.floor(x / u) - 4] === '#') px.fill(0, (y * lado + x) * 4, (y * lado + x) * 4 + 3)
    expect(jsQR(px, lado, lado)?.data).toBe(APP.url)
  })

  it('en reposo solo tapa la esquina, y abierta deja casi toda la pantalla libre', () => {
    const [W, H] = [390, 844]
    const quieta = plegar(W, H, reposo(W, H))!
    for (const [x, y] of quieta.solapa) expect(x > W - 55 && y > H - 55).toBe(true)
    expect(avance(W, H, reposo(W, H))).toBe(0)
    expect(avance(W, H, abierta(W, H))).toBe(1)
    expect(plegar(W, H, [W, H])).toBeNull()
    // El viento la mueve poco y la deja donde estaba.
    for (let t = 0; t < 4; t += 0.05) expect(Math.hypot(...viento(t))).toBeLessThan(26)
    expect(viento(3)).toEqual([0, 0])
  })

  it('un toque la asoma, el segundo la abre, y desde ahí se envía', async () => {
    render(<App />)
    const asa = screen.getByLabelText('Compartir la app')
    const tocar = () => {
      fireEvent.pointerDown(asa, { pointerId: 1, pointerType: 'touch' })
      fireEvent.pointerUp(asa, { pointerId: 1, pointerType: 'touch' })
    }
    tocar()
    expect(asa.getAttribute('aria-expanded')).toBe('false')
    tocar()
    expect(asa.getAttribute('aria-expanded')).toBe('true')
    await act(async () => void fireEvent.click(screen.getByText('Enviarla a alguien')))
    expect(compartir).toHaveBeenCalledWith(APP)
    fireEvent.click(screen.getByLabelText('Cerrar'))
    expect(asa.getAttribute('aria-expanded')).toBe('false')
  })

  it('no está mientras se frena el impulso', () => {
    render(<App />)
    fireEvent.pointerDown(screen.getByLabelText('Mantén pulsado'), { pointerId: 1, pointerType: 'touch' })
    act(() => pintar(1))
    expect(screen.queryByLabelText('Compartir la app')).toBeNull()
  })

  it('sin menú de compartir copia el enlace, y cancelar no es un fallo', async () => {
    compartir.mockRejectedValueOnce(Object.assign(new Error(), { name: 'AbortError' }))
    expect(await enviar(APP)).toBe('cancelada')
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    expect(await enviar(APP)).toBe('copiada')
    expect(writeText.mock.calls[0][0]).toContain(APP.url)
  })
})

describe('el pétalo', () => {
  it('sale después de cerrar el panel de llamar, y se puede rechazar', async () => {
    render(<App />)
    acabar()
    await screen.findByRole('dialog', { name: 'Cuéntaselo a alguien' })
    expect(screen.queryByText('Regala una pausa')).toBeNull()
    fireEvent.click(screen.getAllByLabelText('Cerrar').at(0)!)
    expect(screen.getByText('Regala una pausa')).toBeTruthy()
    fireEvent.click(screen.getByText('Ahora no'))
    expect(screen.getByLabelText('Compartir la app')).toBeTruthy()
  })

  it('lanzarlo hacia arriba abre el menú con su propia dirección', async () => {
    render(<App />)
    acabar()
    await screen.findByRole('dialog', { name: 'Cuéntaselo a alguien' })
    fireEvent.click(screen.getAllByLabelText('Cerrar').at(0)!)
    const petalo = screen.getByLabelText('Regalar un pétalo a alguien')
    fireEvent.pointerDown(petalo, { pointerId: 1, clientX: 200, clientY: 600 })
    fireEvent.pointerMove(petalo, { pointerId: 1, clientX: 200, clientY: 300 })
    await act(async () => void fireEvent.pointerUp(petalo, { pointerId: 1, clientX: 200, clientY: 300 }))
    expect(compartir).toHaveBeenCalledOnce()
    expect(compartir.mock.calls[0][0].url).toMatch(/\/petalo$/)
  })

  it('su página tiene vista previa propia y no compite en los buscadores', () => {
    const html = paginaPetalo(index)
    expect(html).toContain('content="Te regalo una pausa"')
    expect(html).toContain('/petalo.jpg')
    expect(html).toContain('noindex')
    expect(html).toContain('<link rel="canonical" href="https://parada.estoyenello.app/" />')
  })
})
