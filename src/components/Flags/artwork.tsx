import type { ReactNode } from 'react'

export type FlagCode = 'br' | 'us' | 'eu' | 'pt' | 'mx' | 'es'

/** Estrelas da bandeira da União Europeia, em anel. */
const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2
  return { x: 10 + Math.cos(angle) * 5.4, y: 10 + Math.sin(angle) * 5.4 }
})

const US_STARS = [
  [2.5, 2.4],
  [5, 2.4],
  [7.5, 2.4],
  [3.75, 4.6],
  [6.25, 4.6],
  [2.5, 6.8],
  [5, 6.8],
  [7.5, 6.8],
  [3.75, 9],
  [6.25, 9],
]

/** Desenho de cada bandeira num viewBox 20×20 (o recorte redondo é feito no CSS). */
export const FLAG_ARTWORK: Record<FlagCode, ReactNode> = {
  br: (
    <>
      <rect width="20" height="20" fill="#009C3B" />
      <path d="M10 3.2 L18.2 10 L10 16.8 L1.8 10 Z" fill="#FFDF00" />
      <circle cx="10" cy="10" r="3.9" fill="#002776" />
      <path d="M6.3 9.1 Q10 8.1 13.7 10.6" stroke="#fff" strokeWidth="0.75" fill="none" />
    </>
  ),
  us: (
    <>
      <rect width="20" height="20" fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={i * 3.08} width="20" height="1.54" fill="#B22234" />
      ))}
      <rect width="10" height="10.8" fill="#3C3B6E" />
      {US_STARS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.55" fill="#fff" />
      ))}
    </>
  ),
  eu: (
    <>
      <rect width="20" height="20" fill="#003399" />
      {EU_STARS.map(({ x, y }, i) => (
        <circle key={i} cx={x} cy={y} r="0.85" fill="#FFCC00" />
      ))}
    </>
  ),
  pt: (
    <>
      <rect width="20" height="20" fill="#DA291C" />
      <rect width="8" height="20" fill="#046A38" />
      <circle cx="8" cy="10" r="3.3" fill="#FFE000" />
      <circle cx="8" cy="10" r="2" fill="#DA291C" />
      <rect x="7.1" y="9" width="1.8" height="2.2" rx="0.4" fill="#fff" />
    </>
  ),
  mx: (
    <>
      <rect width="20" height="20" fill="#fff" />
      <rect width="6.67" height="20" fill="#006847" />
      <rect x="13.33" width="6.67" height="20" fill="#CE1126" />
      <circle cx="10" cy="10" r="1.6" fill="#8C5A2B" />
    </>
  ),
  es: (
    <>
      <rect width="20" height="20" fill="#AA151B" />
      <rect y="5" width="20" height="10" fill="#F1BF00" />
      <rect x="5" y="8.2" width="2.2" height="3.6" rx="0.4" fill="#AA151B" />
    </>
  ),
}
