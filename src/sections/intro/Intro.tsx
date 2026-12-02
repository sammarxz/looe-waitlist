import { useRef } from 'react'
import { usePlace } from '@/hooks/usePlace'
import { distanceKm, LISBON } from '@/lib/geo'
import { SECTION_ID } from '@/lib/sections'
import { Hero } from './Hero'
import { Journey } from './Journey'
import { useHeroEntrance } from './useHeroEntrance'
import { useJourneyScroll } from './useJourneyScroll'
import './intro.css'

/** Cenas 1 e 2 dividem o mesmo palco fixado: o hero dá lugar ao travelling por "looonge". */
export function Intro({ revealed }: { revealed: boolean }) {
  const root = useRef<HTMLElement>(null)
  const place = usePlace()

  useHeroEntrance(root, revealed)
  useJourneyScroll(root, distanceKm(place, LISBON))

  return (
    <section id={SECTION_ID.intro} ref={root} className="intro">
      <div className="stage">
        <Hero />
        <Journey place={place} />
      </div>
    </section>
  )
}
