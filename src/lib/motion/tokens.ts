/** Curvas e tempos do projeto. Entradas com ease-out forte; movimento na tela com ease-in-out. */
export const EASE = {
  out: 'expo.out',
  inOut: 'power2.inOut',
  playful: 'elastic.out(1, 0.45)',
} as const

/** Suavização do scrub nas cenas fixadas (segundos de atraso em relação ao scroll). */
export const SCRUB = 0.6

/** Ponto em que uma revelação "uma vez só" dispara. */
export const REVEAL_START = 'top 70%'

/** No celular, as cenas fixadas pedem só esta fração do scroll do desktop. */
export const COMPACT_SCENE_SCALE = 0.55
