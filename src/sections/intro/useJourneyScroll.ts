import { useEffect, useRef, type RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { formatKm } from '@/lib/format'
import { EASE, gsap, pinnedTimeline } from '@/lib/motion'

const SCENE_LENGTH = 330 // % da altura da tela
const PAN = { start: 0.36, duration: 0.6 }
/** Progresso da cena em que cada frase da rota assume. */
const STEP_AT = [0, 0.62, 0.9]

const BLUE = '#1C43FD'
/** Onde o topo dos "o" começa, em fração da altura da caixa da palavra (medido na Manrope). */
const O_TOP = 0.28

const stepFor = (progress: number) => STEP_AT.findLastIndex((at) => progress >= at)

/**
 * Scroll da intro: o hero sai, o palco fica azul, a palavra sobe
 * e é percorrida enquanto a rota até Lisboa se desenha.
 */
export function useJourneyScroll(scope: RefObject<HTMLElement | null>, distanceKm: number) {
  // a cidade pode chegar depois (IP); o contador lê sempre o valor mais recente
  const distance = useRef(distanceKm)
  useEffect(() => {
    distance.current = distanceKm
  }, [distanceKm])

  useGSAP(
    () => {
      const section = scope.current!
      const q = <T extends HTMLElement>(selector: string) => section.querySelector<T>(selector)!
      const stage = q('.stage')
      const word = q('.journey__word')
      const kick = q('.journey__kick')
      const proof = q('.hero__proof')
      const steps = q('.journey__steps')
      const km = q('.journey__km')

      const margin = () => Math.max(16, innerWidth * 0.02)
      const wordHeight = () => word.offsetHeight
      const heroBottom = () => proof.offsetTop + proof.offsetHeight
      const restY = () =>
        Math.max(stage.clientHeight - wordHeight() * 0.6, heroBottom() + kick.offsetHeight + 40)
      const raisedY = () => stage.clientHeight * 0.31 - wordHeight() / 2
      // a frase fica colada nos "o", não na caixa da palavra (que tem respiro acima deles)
      const kickY = (wordY: number) =>
        wordY + wordHeight() * O_TOP - kick.offsetHeight - Math.max(12, wordHeight() * 0.06)
      const panEndX = () => Math.min(margin(), innerWidth - word.scrollWidth - margin())

      gsap.set(word, { x: margin, y: restY })
      gsap.set(kick, { xPercent: -50, y: () => kickY(restY()) })

      const counter = { progress: 0 }
      const renderKm = () => {
        km.textContent = formatKm(distance.current * counter.progress)
      }

      pinnedTimeline(section, stage, {
        length: SCENE_LENGTH,
        onUpdate: ({ progress }) => {
          steps.dataset.step = String(stepFor(progress))
        },
      })
        .to('.hero', { y: -90, autoAlpha: 0, duration: 0.15, ease: 'power1.in' }, 0.03)
        .to(word, { y: raisedY, duration: 0.2, ease: EASE.inOut }, 0.1)
        .to(kick, { y: () => kickY(raisedY()), duration: 0.2, ease: EASE.inOut }, 0.1)
        .to(stage, { backgroundColor: BLUE, duration: 0.1 }, 0.16)
        .to([word, kick], { color: '#fff', duration: 0.1 }, 0.16)
        .fromTo('.journey__route-scene', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.26)
        .to(word, { x: panEndX, duration: PAN.duration }, PAN.start)
        .fromTo('.journey__route i', { scaleX: 0 }, { scaleX: 1, duration: PAN.duration }, PAN.start)
        .fromTo(
          counter,
          { progress: 0 },
          { progress: 1, duration: PAN.duration, onUpdate: renderKm },
          PAN.start,
        )
        .to({}, { duration: 0.04 })
    },
    { scope },
  )
}
