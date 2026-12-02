const matches = (query: string) => typeof window !== 'undefined' && window.matchMedia(query).matches

/** Breakpoints usados pelo JS. Os mesmos valores aparecem nos @media do CSS. */
export const MEDIA = {
  compact: '(max-width: 760px)',
  wide: '(min-width: 761px)',
} as const

export const prefersReducedMotion = () => matches('(prefers-reduced-motion: reduce)')

/** Mouse ou trackpad (hover real). Em toque, efeitos de hover ficam desligados. */
export const hasFinePointer = () => matches('(hover: hover) and (pointer: fine)')

/** Tela de celular: cenas mais curtas e interações pensadas para o polegar. */
export const isCompact = () => matches(MEDIA.compact)
