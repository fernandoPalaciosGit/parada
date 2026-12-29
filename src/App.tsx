import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Cinta } from './Cinta'
import { Pegatina } from './compartir/Pegatina'
import { Regalo } from './compartir/Regalo'
import { guardarModo, leer, leerModo, type Modo } from './datos'
import { aire, avanzar, calma, frase, INICIO, numero, ola, subiendo, terminada, type Cuenta } from './dominio/cuenta'
import { papelCss } from './flor/pintar'
import { Icono } from './Iconos'
import { useInstalacion } from './instalacion'
import { Ojo, type Mando } from './ojo/Ojo'
import { fondoCss, TAPA, tintaOscura } from './ojo/pintar'
import { Apagar } from './pantallas/Apagar'
import { Instalar } from './pantallas/Instalar'
import { Numero } from './pantallas/Numero'
import { Guardar, Seguimiento } from './pantallas/Seguimiento'

type Hoja = null | 'seguimiento' | 'apagar' | 'instalar' | 'guardar'
type Vista = { jugando: boolean; n: number; texto: string; sube: boolean; oscura: boolean; fin: boolean; libre: boolean }
const REPOSO: Vista = { jugando: false, n: 10, texto: '', sube: false, oscura: false, fin: false, libre: false }

export function App() {
  const [vista, setVista] = useState(REPOSO)
  const [hoja, setHoja] = useState<Hoja>(null)
  const [regalo, setRegalo] = useState(false)
  const [compartiendo, setCompartiendo] = useState(false)
  const pagina = useRef<HTMLDivElement>(null)
  const [datos, setDatos] = useState(leer)
  const [modo, setModo] = useState<Modo>(leerModo)
  const { modo: instalacion, instalar } = useInstalacion()
  const mando = useRef<Mando>({ calma: 0, pulsado: false, dedo: null, aire: null, ola: 0, onda: 0 })
  const cuenta = useRef<Cuenta>(INICIO)
  const jugando = useRef(false)
  const puntero = useRef<number | null>(null)
  const zona = useRef<HTMLButtonElement>(null)

  const reposo = useCallback(() => {
    cuenta.current = INICIO
    jugando.current = false
    mando.current = { ...mando.current, pulsado: false, dedo: null, aire: null, ola: 0 }
    setVista(REPOSO)
    setHoja(null)
    setRegalo(false)
  }, [])

  const alPintar = useCallback((dt: number) => {
    const m = mando.current
    if (jugando.current) {
      const antes = cuenta.current
      const c = (cuenta.current = avanzar(cuenta.current, dt, m.pulsado))
      if (numero(c) < numero(antes)) m.onda = 0.22
      if (terminada(c) && !terminada(antes)) m.onda = 0.5
      m.aire = aire(c)
      m.ola = m.pulsado ? ola(c) : m.ola * Math.exp(-dt * 3)
      const nueva: Vista = { jugando: true, n: numero(c), texto: frase(c, m.pulsado), sube: subiendo(c), oscura: tintaOscura(Math.max(0, calma(c) - TAPA * m.ola)), fin: terminada(c), libre: terminada(c) && !m.pulsado }
      setVista((v) => (v.n === nueva.n && v.texto === nueva.texto && v.sube === nueva.sube && v.oscura === nueva.oscura && v.fin === nueva.fin && v.libre === nueva.libre && v.jugando ? v : nueva))
    }
    // El fondo persigue a la cuenta con suavidad: nunca da un salto.
    const meta = calma(cuenta.current)
    m.calma += (meta - m.calma) * Math.min(1, dt * 2.4)
  }, [])

  // La vibración solo existe en Android; en iPhone la llamada no hace nada.
  const alLatir = useCallback(() => {
    if (jugando.current && mando.current.pulsado) navigator.vibrate?.([14, 170, 9])
  }, [])

  useEffect(() => {
    if (!vista.fin) return
    // Al levantar el dedo, el panel sale ya: cualquier espera parece un atasco.
    const t = setTimeout(() => setHoja('seguimiento'), vista.libre ? 0 : 7000)
    return () => clearTimeout(t)
  }, [vista.fin, vista.libre])

  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', (modo === 'flor' ? papelCss : fondoCss)(calma(cuenta.current)))
  }, [vista, modo])

  useEffect(() => {
    const soltar = () => {
      puntero.current = null
      mando.current.pulsado = false
    }
    const quieto = (e: Event) => {
      if (!(e.target instanceof HTMLInputElement)) e.preventDefault()
    }
    addEventListener('blur', soltar)
    document.addEventListener('visibilitychange', soltar)
    for (const n of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(n, quieto)
    return () => {
      removeEventListener('blur', soltar)
      document.removeEventListener('visibilitychange', soltar)
      for (const n of ['contextmenu', 'selectstart', 'dragstart']) document.removeEventListener(n, quieto)
    }
  }, [])

  // iOS abre su lupa de texto al tocar y volver a mantener, aunque nada sea seleccionable (WebKit 251572).
  // Solo lo evita cancelar el toque, y React registra `touchstart` como pasivo: hay que escucharlo a mano.
  useEffect(() => {
    const z = zona.current
    const sinLupa = (e: TouchEvent) => {
      // Sin puntero activo es un lector de pantalla: necesita que el toque acabe en clic.
      if (puntero.current !== null && e.cancelable) e.preventDefault()
    }
    z?.addEventListener('touchstart', sinLupa, { passive: false })
    return () => z?.removeEventListener('touchstart', sinLupa)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.modo = modo
  }, [modo])

  const situar = (e: PointerEvent<HTMLElement>) => {
    const c = e.currentTarget.getBoundingClientRect()
    mando.current.dedo = { x: e.clientX - c.left, y: e.clientY - c.top }
  }
  const pulsar = () => {
    if (terminada(cuenta.current)) return
    jugando.current = true
    mando.current.onda = 0.4
    mando.current.pulsado = true
  }
  const cambiar = () => {
    const otro = modo === 'ojo' ? 'flor' : 'ojo'
    guardarModo(otro)
    setModo(otro)
  }
  const cerrar = () => {
    if (hoja === 'guardar') setDatos(leer())
    if (hoja === 'apagar' || (hoja === 'guardar' && jugando.current)) setHoja('seguimiento')
    else if (hoja === 'seguimiento') {
      // El regalo llega solo con la cuenta acabada y después de cerrar el panel: antes va la llamada.
      if (modo === 'flor' && terminada(cuenta.current)) {
        setHoja(null)
        setRegalo(true)
      } else reposo()
    }
    else setHoja(null)
  }

  const { jugando: enJuego, n, texto, sube, oscura, fin } = vista
  return (
    <MotionConfig reducedMotion="user">
    <main className={modo === 'flor' ? 'app oscura flor' : oscura ? 'app oscura' : 'app'}>
      <div ref={pagina} className="pagina" inert={compartiendo}>
      <Ojo mando={mando} modo={modo} altura={hoja ? 0.25 : modo === 'flor' ? 0.52 : 0.55} alPintar={alPintar} alLatir={alLatir} />
      <button
        ref={zona}
        type="button"
        className="zona"
        aria-label={enJuego ? `Va por el ${n}. Mantén pulsado` : 'Mantén pulsado'}
        inert={hoja !== null || regalo}
        onPointerDown={(e) => {
          if (puntero.current !== null || (e.pointerType === 'mouse' && e.button)) return
          puntero.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          situar(e)
          pulsar()
        }}
        onPointerMove={(e) => e.pointerId === puntero.current && situar(e)}
        onPointerUp={(e) => {
          if (e.pointerId !== puntero.current) return
          puntero.current = null
          mando.current.pulsado = false
        }}
        onPointerCancel={() => {
          puntero.current = null
          mando.current.pulsado = false
        }}
        onLostPointerCapture={(e) => {
          // Red de seguridad: si el sistema se traga el aviso de soltar, el dedo no se queda «puesto».
          if (e.pointerId !== puntero.current) return
          puntero.current = null
          mando.current.pulsado = false
        }}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          mando.current.dedo = null
          pulsar()
        }}
        onKeyUp={() => {
          mando.current.pulsado = false
        }}
        onClick={(e) => {
          // Lectores de pantalla: cada activación alterna entre mantener y soltar.
          if (e.detail !== 0) return
          if (mando.current.pulsado) mando.current.pulsado = false
          else pulsar()
        }}
      />
      {!hoja && (
        <>
          {/* Todo lo que hay que leer va por encima del ojo: el dedo y la mano tapan lo de abajo. */}
          <div className="arriba">
            <div className="cuenta">
            <AnimatePresence initial={false}>
              {enJuego && !fin ? (
                <Numero key={n} n={n} sube={sube} cuenta={cuenta} modo={modo} />
              ) : (
                <motion.h1 key={regalo ? 'regalo' : fin ? 'fin' : 'reposo'} initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.6 }}>
                  {regalo ? 'Regala una pausa' : fin ? 'Ya puedes soltar' : 'Mantén pulsado'}
                </motion.h1>
              )}
            </AnimatePresence>
            </div>
            <p className="frase" aria-live="polite">
              <motion.span key={texto} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>{texto}</motion.span>
            </p>
          </div>
          <div className="abajo">
            {regalo ? (
              <Regalo alAcabar={reposo} />
            ) : enJuego ? (
              <motion.button key="llamar" type="button" className="pastilla" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.7 }} onClick={() => setHoja('seguimiento')}><Icono de="telefono" t={20} /> Llamar a mi seguimiento</motion.button>
            ) : (
              <motion.div key="inicio" className="inicio" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                {instalacion && <button type="button" className="boton claro" onClick={() => (instalacion === 'directa' ? void instalar() : setHoja('instalar'))}>Instalar en mi móvil</button>}
                <button type="button" className="enlace" onClick={() => setHoja('guardar')}>{datos ? 'Cambiar mi seguimiento' : 'Añadir mi seguimiento'}</button>
              </motion.div>
            )}
          </div>
        </>
      )}
      <AnimatePresence>{!hoja && !enJuego && <Cinta key="cinta" modo={modo} alCambiar={cambiar} />}</AnimatePresence>
      <AnimatePresence>
        {hoja === 'seguimiento' && <Seguimiento key="s" datos={datos} alCerrar={cerrar} alApagar={() => setHoja('apagar')} alGuardar={() => setHoja('guardar')} alRepetir={fin ? reposo : undefined} />}
        {hoja === 'apagar' && <Apagar key="a" alCerrar={cerrar} />}
        {hoja === 'instalar' && <Instalar key="i" alCerrar={cerrar} />}
        {hoja === 'guardar' && <Guardar key="g" datos={datos} alCerrar={cerrar} />}
      </AnimatePresence>
      </div>
      <Pegatina pagina={pagina} visible={!hoja && !enJuego} alAbrir={setCompartiendo} />
    </main>
    </MotionConfig>
  )
}
