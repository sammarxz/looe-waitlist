import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { EASE, gsap, onEnterOnce, prefersReducedMotion, revealUp, revealWords } from '@/lib/motion'
import { SECTION_ID } from '@/lib/sections'
import { Features } from './Features'
import { NUDGE_ID, ScratchCard } from './ScratchCard'
import './secrets.css'

/** Cena 5: "Tudo à vista. Quase tudo." Recursos à mostra e uma raspadinha com um segredo. */
export function Secrets() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const trigger = root.current
      revealWords('.secrets__title span', trigger)
      revealUp('.feature', trigger, { y: 28, stagger: 0.1, delay: 0.2 })
      revealUp('.scratch', trigger, { y: 40, duration: 1, delay: 0.3 })
      gsap.from('.scratch__bubble', {
        scale: 0.9,
        opacity: 0,
        duration: 0.5,
        ease: EASE.out,
        delay: 1.1,
        transformOrigin: '100% 100%',
        scrollTrigger: onEnterOnce(trigger),
      })
      if (prefersReducedMotion()) return

      gsap.from('.scratch__mascot-figure', {
        yPercent: 70,
        duration: 1,
        ease: EASE.out,
        delay: 0.7,
        scrollTrigger: onEnterOnce(trigger),
      })
      // Loop de atenção: o Loo cutuca a raspadinha de vez em quando, até a pessoa interagir.
      gsap
        .timeline({
          id: NUDGE_ID,
          repeat: -1,
          repeatDelay: 6,
          delay: 3.2,
          scrollTrigger: onEnterOnce(trigger),
        })
        .to('.scratch__mascot-figure', { y: -14, rotate: -4, duration: 0.25, ease: 'power2.out' })
        .to('.scratch__mascot-figure', { y: 0, rotate: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' })
    },
    { scope: root },
  )

  return (
    <section id={SECTION_ID.secrets} ref={root} className="secrets panel">
      <h2 className="secrets__title">
        <span>Tudo à vista.</span>
        <span className="secrets__soft">Quase tudo.</span>
      </h2>
      <div className="secrets__bento">
        <Features />
        <ScratchCard />
      </div>
    </section>
  )
}
