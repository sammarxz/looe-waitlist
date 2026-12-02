const matches = (query: string) => typeof window !== 'undefined' && window.matchMedia(query).matches

export const prefersReducedMotion = () => matches('(prefers-reduced-motion: reduce)')

/** Mouse ou trackpad (hover real). Em toque, efeitos de hover ficam desligados. */
export const hasFinePointer = () => matches('(hover: hover) and (pointer: fine)')
