let canvas: HTMLCanvasElement | null = null

/**
 * Distância, em px, do topo da caixa de linha de `el` até o topo do glifo `glyph`.
 * Usa as métricas da fonte do próprio navegador, que variam por plataforma
 * (o Safari no iPhone posiciona os glifos diferente do Chrome).
 * Retorna `null` se o navegador não expõe essas métricas.
 */
export function glyphTopOffset(el: Element, glyph: string): number | null {
  canvas ??= document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const style = getComputedStyle(el)
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const metrics = ctx.measureText(glyph)
  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = metrics
  if (!ascent || !descent) return null

  // a linha centraliza ascent + descent dentro do line-height (meia-entrelinha em cima e embaixo)
  const lineHeight = parseFloat(style.lineHeight)
  const baseline = (lineHeight - (ascent + descent)) / 2 + ascent
  return baseline - metrics.actualBoundingBoxAscent
}
