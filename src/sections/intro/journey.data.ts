import type { Place } from '@/lib/geo'

/** "looooo…nge": a palavra que a câmera percorre do "l" ao "nge". */
export const LONG_WORD = 'l' + 'o'.repeat(14) + 'nge'

/** Frases da rota, na ordem em que aparecem durante o travelling. */
export const journeySteps = (place: Place) => [
  place.name ? `De ${place.name}…` : 'Daqui do Brasil…',
  '…até o seu próximo cliente em Lisboa.',
  'Pra Looe, é logo ali.',
]
