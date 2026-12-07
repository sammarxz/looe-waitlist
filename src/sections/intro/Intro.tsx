import { useMemo, useRef } from 'react'
import { usePlace } from '@/hooks/usePlace'
import { distanceKm, pickDestination } from '@/lib/geo'
import { SECTION_ID } from '@/lib/sections'
import { Hero } from './Hero'
import { Journey } from './Journey'
import { useHeroEntrance } from './useHeroEntrance'
import { useJourneyScroll } from './useJourneyScroll'
import './intro.css'

/** Cenas 1 e 2 dividem o mesmo palco fixado: o hero dá lugar ao travelling por "looonge". */
export function Intro({ revealed }: { revealed: boolean }) {
  const root = useRef<HTMLElement>(null)
  const origin = usePlace()
  const destination = useMemo(() => pickDestination(origin), [origin])

  useHeroEntrance(root, revealed)
  useJourneyScroll(root, distanceKm(origin, destination))

  return (
    <section id={SECTION_ID.intro} ref={root} className="intro panel">
      <div className="stage">
        <Hero />
        <Journey origin={origin} destination={destination} />
      </div>
    </section>
  )
}
