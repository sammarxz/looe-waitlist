const BRAND_FONT = '"Manrope Variable", Manrope, sans-serif'
const RADIUS = 28
const COLORS = {
  film: '#1C43FD',
  pattern: 'rgba(78, 110, 255, 0.55)',
  chip: '#3A5BFF',
  text: '#fff',
  subtle: '#C7D3FF',
}

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string }

const setTracking = (ctx: Ctx, value: string) => {
  if ('letterSpacing' in ctx) ctx.letterSpacing = value
}

/** Textura de "oooo" ao fundo: a marca escondida na película. */
function paintPattern(ctx: Ctx) {
  ctx.fillStyle = COLORS.pattern
  ctx.font = `800 120px ${BRAND_FONT}`
  setTracking(ctx, '-8px')
  for (let row = 0; row < 7; row++) ctx.fillText('o'.repeat(16), -60 + (row % 2) * 55, 70 + row * 110)
  setTracking(ctx, '0px')
}

function paintCopy(ctx: Ctx, width: number, height: number) {
  const cx = width / 2
  const cy = height * 0.47
  ctx.textAlign = 'center'

  ctx.font = `700 13px ${BRAND_FONT}`
  const chipWidth = ctx.measureText('Spoiler').width + 24
  ctx.fillStyle = COLORS.chip
  ctx.beginPath()
  ctx.roundRect(cx - chipWidth / 2, cy - 96, chipWidth, 26, 13)
  ctx.fill()
  ctx.fillStyle = COLORS.text
  ctx.fillText('Spoiler', cx, cy - 78)

  const size = Math.min(84, width * 0.12)
  const baseline = cy + size * 0.32
  ctx.font = `800 ${size}px ${BRAND_FONT}`
  setTracking(ctx, `${-size * 0.055}px`)
  ctx.fillText('E tem mais.', cx, baseline)
  setTracking(ctx, '0px')

  ctx.font = `500 18px ${BRAND_FONT}`
  ctx.fillStyle = COLORS.subtle
  ctx.fillText('Raspe pra descobrir o que', cx, baseline + 40)
  ctx.fillText('a gente ainda não contou.', cx, baseline + 66)
}

/** Um trecho já raspado ensina o gesto sem precisar de instrução. */
function paintSampleStroke(ctx: Ctx, width: number, height: number) {
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 46
  ctx.beginPath()
  ctx.moveTo(width * 0.64, height * 0.86)
  ctx.bezierCurveTo(width * 0.7, height * 0.74, width * 0.75, height * 0.92, width * 0.83, height * 0.78)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
}

/** Pinta a película da raspadinha no tamanho atual do canvas (com densidade de pixels). */
export function paintFilm(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d') as Ctx | null
  if (!ctx) return
  const { width, height } = canvas.getBoundingClientRect()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, width, height)

  ctx.beginPath()
  ctx.roundRect(0, 0, width, height, RADIUS)
  ctx.fillStyle = COLORS.film
  ctx.fill()

  ctx.save()
  ctx.clip()
  paintPattern(ctx)
  ctx.restore()

  paintCopy(ctx, width, height)
  paintSampleStroke(ctx, width, height)
}
