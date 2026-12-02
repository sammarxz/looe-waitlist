import { useCallback, useEffect, useRef, useState } from 'react'
import { Flags } from '@/components/Flags/Flags'
import { Mascot } from '@/components/Mascot/Mascot'
import { EASE, gsap, prefersReducedMotion } from '@/lib/motion'
import { paintFilm } from './paintFilm'
import { SECRETS } from './secrets.data'
import { useScratchCanvas } from './useScratchCanvas'

export const NUDGE_ID = 'mascot-nudge'

const randomIndex = () => Math.floor(Math.random() * SECRETS.length)

/** Raspadinha com um segredo sorteado. O Loo espia atrás do card e comemora na revelação. */
export function ScratchCard() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mascot = useRef<HTMLDivElement>(null)
  const reveal = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(randomIndex)
  const [revealed, setRevealed] = useState(false)
  const [touched, setTouched] = useState(false)
  const secret = SECRETS[index]

  const handleFirstTouch = useCallback(() => {
    setTouched(true)
    gsap.getById(NUDGE_ID)?.kill() // já entendeu o convite: o Loo para de cutucar
  }, [])
  const handleReveal = useCallback(() => setRevealed(true), [])
  useScratchCanvas(canvas, { onFirstTouch: handleFirstTouch, onReveal: handleReveal })

  // Revelação: o momento de "delight" da página.
  useEffect(() => {
    if (!revealed || prefersReducedMotion()) return
    gsap.fromTo(
      mascot.current,
      { scale: 0.86, y: 24 },
      { scale: 1, y: 0, duration: 0.7, ease: 'back.out(2.2)' },
    )
    gsap.fromTo(
      reveal.current!.children,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: EASE.out, stagger: 0.05 },
    )
  }, [revealed])

  const scratchAnother = () => {
    setIndex((i) => (i + 1) % SECRETS.length)
    setRevealed(false)
    setTouched(false)
    requestAnimationFrame(() => canvas.current && paintFilm(canvas.current))
  }

  const state = `${revealed ? ' is-revealed' : ''}${touched ? ' is-touched' : ''}`
  const pose = revealed ? 'celebrating' : 'peeking'

  return (
    <div className={`scratch${state}`}>
      <div ref={reveal} className="scratch__reveal" aria-live="polite" aria-hidden={!revealed}>
        <span className="scratch__tag">
          Spoiler {index + 1} de {SECRETS.length}
        </span>
        <p className="scratch__joke">{secret.joke}</p>
        <h3>{secret.title}</h3>
        <p className="scratch__description">{secret.description}</p>
        <div className="scratch__widget">
          <Flags codes={secret.widget.flags} />
          <div>
            <b>{secret.widget.title}</b>
            <small>{secret.widget.detail}</small>
          </div>
          <time>{secret.widget.time}</time>
        </div>
        <div className="scratch__again">
          <button type="button" onClick={scratchAnother}>
            Raspar outra
          </button>
          <span>Ainda tem {SECRETS.length - 1} segredos.</span>
        </div>
      </div>

      <canvas ref={canvas} className="scratch__film" data-cursor="Raspe" aria-hidden="true" />
      <span className="scratch__coin-hint" aria-hidden="true">
        $
      </span>
      <button className="scratch__skip" type="button" onClick={handleReveal}>
        Prefere não raspar? Revelar
      </button>

      <div ref={mascot} className={`scratch__mascot scratch__mascot--${pose}`}>
        <div className="scratch__mascot-figure">
          <Mascot pose={pose} />
        </div>
      </div>
      <span className="scratch__bubble">{revealed ? 'Viu? Valeu a pena.' : 'Psiu. Raspa aí.'}</span>
    </div>
  )
}
