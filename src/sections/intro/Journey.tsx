import type { Place } from '@/lib/geo'
import { journeySteps, LONG_WORD } from './journey.data'

/** Cena 2: tagline gigante e a rota da cidade de quem lê até Lisboa. */
export function Journey({ place }: { place: Place }) {
  return (
    <>
      <p className="journey__kick">Perto de quem pensa</p>
      <div className="journey__track">
        <p className="journey__word" aria-hidden="true">
          {LONG_WORD}
        </p>
      </div>
      <span className="sr-only">Perto de quem pensa longe.</span>

      <div className="journey__route-scene">
        <div className="journey__steps" data-step="0" aria-live="polite">
          {journeySteps(place).map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <strong className="journey__km">0 km</strong>
        <div className="journey__route">
          <span>{place.name ?? 'Brasil'}</span>
          <b>
            <i />
          </b>
          <span>Lisboa</span>
        </div>
      </div>
    </>
  )
}
