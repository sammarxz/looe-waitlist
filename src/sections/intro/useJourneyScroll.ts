import { useEffect, useRef, type RefObject } from 'react'
import { useGSAP } from '@gsap/react'
import { formatKm } from '@/lib/format'
import { EASE, gsap, isCompact, pinnedTimeline } from '@/lib/motion'
import { glyphTopOffset } from '@/lib/typeMetrics'

const SCENE_LENGTH = 330 // % da altura da tela
const PAN = { start: 0.36, duration: 0.6 }
/** Progresso da cena em que cada frase da rota assume. */
const STEP_AT = [0, 0.62, 0.9]

const BLUE = '#1C43FD'
/** Reserva caso o navegador não exponha as métricas da fonte: topo do glifo em fração da caixa. */
const GLYPH_TOP_FALLBACK = { o: 0.28, l: 0.04 }

const stepFor = (progress: number) => STEP_AT.findLastIndex((at) => progress >= at)

/**
 * Scroll da intro: o hero sai, o palco fica azul, a palavra sobe
 * e é percorrida enquanto a rota até o destino se desenha.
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
      // A frase encosta na palavra, não na caixa dela (que tem respiro acima dos glifos).
      // No desktop ela fica sobre os "o"; no celular, a palavra é estreita e o "l" ficaria
      // ao lado da frase, então ela sobe para acima do "l".
      const anchorTop = () => {
        const glyph = isCompact() ? 'l' : 'o'
        return glyphTopOffset(word, glyph) ?? wordHeight() * GLYPH_TOP_FALLBACK[glyph]
      }
      const kickGap = () => Math.max(16, wordHeight() * 0.06)
      const kickY = (wordY: number) => wordY + anchorTop() - kick.offsetHeight - kickGap()
      const panEndX = () => Math.min(margin(), innerWidth - word.scrollWidth - margin())

      gsap.set(word, { x: margin })
      gsap.set(kick, { xPercent: -50 })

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
        // fromTo com funções: as posições são recalculadas a cada refresh (fonte carregada, resize)
        .fromTo(word, { y: restY }, { y: raisedY, duration: 0.2, ease: EASE.inOut }, 0.1)
        .fromTo(
          kick,
          { y: () => kickY(restY()) },
          { y: () => kickY(raisedY()), duration: 0.2, ease: EASE.inOut },
          0.1,
        )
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
