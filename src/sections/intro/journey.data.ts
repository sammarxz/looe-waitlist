import type { Place } from '@/lib/geo'

/** "looooo…nge": a palavra que a câmera percorre do "l" ao "nge". */
export const LONG_WORD = 'l' + 'o'.repeat(14) + 'nge'

/** Cidades que pedem artigo: "do Porto", não "de Porto". */
const CITIES_WITH_ARTICLE = new Set(['Porto', 'Rio de Janeiro', 'Recife', 'Crato', 'Cairo'])

const fromCity = (name: string) => `${CITIES_WITH_ARTICLE.has(name) ? 'Do' : 'De'} ${name}…`

/** Frases da rota, na ordem em que aparecem durante o travelling. */
export const journeySteps = (origin: Place, destination: Place) => [
  origin.name ? fromCity(origin.name) : 'Daqui do Brasil…',
  `…até o seu próximo cliente em ${destination.name}.`,
  'Pra Looe, é logo ali.',
]
