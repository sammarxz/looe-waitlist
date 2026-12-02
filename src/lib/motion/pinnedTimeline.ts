import { gsap } from './gsap'
import { SCRUB } from './tokens'

type Options = {
  /** Duração da cena em % da altura da tela (ex.: 330 = 3,3 telas de scroll). */
  length: number
  onUpdate?: (self: ScrollTrigger) => void
  onRefresh?: (self: ScrollTrigger) => void
  onRefreshInit?: (self: ScrollTrigger) => void
}

/**
 * Timeline presa ao scroll: a seção fica fixa (pin) enquanto o scroll avança a animação.
 * As posições usam frações de 0 a 1, então a timeline inteira tem duração 1.
 */
export function pinnedTimeline(trigger: Element, pin: Element, { length, ...callbacks }: Options) {
  return gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger,
      pin,
      start: 'top top',
      end: `+=${length}%`,
      scrub: SCRUB,
      invalidateOnRefresh: true,
      ...callbacks,
    },
  })
}
