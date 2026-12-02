import type { RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, pinnedTimeline } from '@/lib/motion'
import { HOLD_DAYS } from './payout.data'

const SCENE_LENGTH = 400 // % da altura da tela
/** Espaço extra do trilho depois do último ponto, para a linha "passar" pelo card final. */
const TRACK_TAIL = 56

/**
 * Cena 4 no scroll: o contador sobe até 180 dias e é riscado;
 * depois a linha do tempo do repasse se preenche, acendendo cada etapa.
 */
export function usePayoutScroll(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = scope.current!
      const stage = section.querySelector<HTMLElement>('.stage')!
      const timeline = section.querySelector<HTMLElement>('.payout__timeline')!
      const track = section.querySelector<HTMLElement>('.payout__track')!
      const days = section.querySelector<HTMLElement>('.payout__days-count')!
      const steps = [...section.querySelectorAll<HTMLElement>('.payout-step')]
      let marks: number[] = []

      // Trilho medido a partir dos pontos (layout, uma vez por refresh).
      const layoutTrack = () => {
        const origin = timeline.getBoundingClientRect().top
        const centers = steps.map((step) => {
          const dot = step.querySelector('.payout-step__dot')!.getBoundingClientRect()
          return dot.top + dot.height / 2 - origin
        })
        const top = centers[0]
        const bottom = centers[centers.length - 1] + TRACK_TAIL
        track.style.top = `${top}px`
        track.style.height = `${bottom - top}px`
        marks = centers.map((y) => (y - top) / (bottom - top))
      }

      const counter = { days: 0 }
      const fill = { progress: 0 }
      const renderDays = () => {
        days.textContent = String(Math.round(counter.days))
      }
      const lightSteps = () => {
        steps.forEach((step, i) => {
          step.classList.toggle('is-on', fill.progress > 0 && fill.progress >= marks[i] - 0.001)
        })
      }

      pinnedTimeline(section, stage, {
        length: SCENE_LENGTH,
        onRefresh: layoutTrack,
        onRefreshInit: () => gsap.set(timeline, { clearProps: 'transform' }),
      })
        // 1) o contador sobe com o scroll; 2) o risco atravessa; 3) entra a linha do tempo
        .fromTo(
          counter,
          { days: 0 },
          { days: HOLD_DAYS, duration: 0.24, ease: 'power1.in', onUpdate: renderDays },
          0,
        )
        .fromTo('.payout__strike', { scaleX: 0 }, { scaleX: 1, duration: 0.14 }, 0.27)
        .to(
          '.payout__days',
          { y: () => -stage.clientHeight * 0.4, autoAlpha: 0, duration: 0.12, ease: 'power2.in' },
          0.44,
        )
        .to('.payout__problem', { yPercent: -60, autoAlpha: 0, duration: 0.12, ease: 'power1.in' }, 0.46)
        .fromTo('.payout__answer', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.51)
        .fromTo(timeline, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.53)
        .fromTo('.payout__track i', { scaleY: 0 }, { scaleY: 1, duration: 0.36 }, 0.6)
        .fromTo(fill, { progress: 0 }, { progress: 1, duration: 0.36, onUpdate: lightSteps }, 0.6)
        .to({}, { duration: 0.06 })
    },
    { scope },
  )
}
