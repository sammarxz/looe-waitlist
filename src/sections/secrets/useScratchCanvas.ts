import { useEffect, type RefObject } from 'react'
import { paintFilm } from './paintFilm'

const BRUSH = 58
/** Fração raspada a partir da qual a película some sozinha. */
const REVEAL_AT = 0.42
const CHECK_EVERY_MS = 160
/** Amostra 1 a cada 16 pixels (canal alfa) para medir a área raspada. */
const SAMPLE_STRIDE = 64

type Point = { x: number; y: number }

type Options = {
  onFirstTouch: () => void
  onReveal: () => void
}

function clearedRatio(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  let cleared = 0
  let samples = 0
  for (let i = 3; i < data.length; i += SAMPLE_STRIDE) {
    samples++
    if (data[i] < 40) cleared++
  }
  return cleared / samples
}

/**
 * Transforma um canvas em raspadinha: pinta a película, apaga com o dedo
 * e avisa quando já dá pra revelar. Repinta quando a largura muda.
 */
export function useScratchCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { onFirstTouch, onReveal }: Options,
) {
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let last: Point | null = null
    let lastCheck = 0

    const toLocal = (event: PointerEvent): Point => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const scratchTo = (point: Point) => {
      if (!last) return
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = BRUSH
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(point.x, point.y)
      ctx.stroke()
      last = point
    }

    const checkReveal = () => {
      if (clearedRatio(ctx, canvas) > REVEAL_AT) onReveal()
    }

    const onPointerDown = (event: PointerEvent) => {
      event.preventDefault()
      canvas.setPointerCapture(event.pointerId)
      last = toLocal(event)
      scratchTo({ x: last.x + 0.1, y: last.y }) // um toque já deixa marca
      onFirstTouch()
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!last) return
      scratchTo(toLocal(event))
      const now = performance.now()
      if (now - lastCheck > CHECK_EVERY_MS) {
        lastCheck = now
        checkReveal()
      }
    }

    const onPointerUp = () => {
      if (!last) return
      last = null
      checkReveal()
    }

    const events = {
      pointerdown: onPointerDown,
      pointermove: onPointerMove,
      pointerup: onPointerUp,
      pointercancel: onPointerUp,
    } as const
    for (const [type, handler] of Object.entries(events))
      canvas.addEventListener(type, handler as EventListener)

    let paintedWidth = 0
    const resize = new ResizeObserver(() => {
      const width = canvas.clientWidth
      if (Math.abs(width - paintedWidth) <= 2) return
      paintedWidth = width
      paintFilm(canvas)
    })
    // espera a fonte da marca para o texto da película não sair com a fonte do sistema
    document.fonts.load(`800 80px "Manrope Variable"`).finally(() => resize.observe(canvas))

    return () => {
      for (const [type, handler] of Object.entries(events))
        canvas.removeEventListener(type, handler as EventListener)
      resize.disconnect()
    }
  }, [canvasRef, onFirstTouch, onReveal])
}
