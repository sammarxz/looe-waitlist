import type { Place } from '@/lib/geo'
import { journeySteps, LONG_WORD } from './journey.data'

type JourneyProps = { origin: Place; destination: Place }

/** Cena 2: tagline gigante e a rota da cidade de quem lê até um destino longe dela. */
export function Journey({ origin, destination }: JourneyProps) {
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
          {journeySteps(origin, destination).map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <strong className="journey__km">0 km</strong>
        <div className="journey__route">
          <span>{origin.name ?? 'Brasil'}</span>
          <b>
            <i />
          </b>
          <span>{destination.name}</span>
        </div>
      </div>
    </>
  )
}
