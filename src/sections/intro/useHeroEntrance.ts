import type { RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { EASE, gsap, prefersReducedMotion, SplitText } from '@/lib/motion'

/** Entrada do hero: um único momento orquestrado, logo depois da cortina. */
export function useHeroEntrance(scope: RefObject<HTMLElement | null>, revealed: boolean) {
  useGSAP(
    () => {
      if (!revealed || prefersReducedMotion()) return
      const title = SplitText.create('.hero__title', { type: 'lines,words', mask: 'lines' })

      gsap
        .timeline({ defaults: { ease: EASE.out } })
        .from('.hero__logo', { opacity: 0, y: -8, duration: 0.8 }, 0)
        .from(title.words, { yPercent: 115, duration: 1.1, stagger: 0.07 }, 0.05)
        .from('.hero__lede', { opacity: 0, y: 18, duration: 0.9 }, 0.32)
        .from('.hero__cta', { opacity: 0, y: 14, duration: 0.9 }, 0.42)
        .from('.hero__proof', { opacity: 0, duration: 0.8 }, 0.55)
        .from('.journey__track', { yPercent: 18, opacity: 0, duration: 1.4 }, 0.25)
        .from('.journey__kick', { opacity: 0, duration: 0.8 }, 0.6)
    },
    { scope, dependencies: [revealed] },
  )
}
