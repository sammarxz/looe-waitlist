import { useEffect, type RefObject } from 'react'
import { gsap, hasFinePointer, prefersReducedMotion } from '@/lib/motion'

const IDLE_MS = 2500
const BLINK_EVERY = { min: 3, spread: 3.5 } // segundos

const blink = (eyes: Element[], times = 1) =>
  gsap.to(eyes, { scaleY: 0.08, duration: 0.09, yoyo: true, repeat: times * 2 - 1, ease: 'power2.inOut' })

/**
 * Olhos vivos: seguem o mouse com uma mola; com o mouse parado (ou no toque),
 * olham para o campo de e-mail. Piscam de vez em quando.
 * Retorna `celebrate` para uma piscada dupla.
 */
export function useEyes(scope: RefObject<HTMLElement | null>, lookAt: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const pupils = [...scope.current!.querySelectorAll<HTMLElement>('.eyes__pupil')]
    const eyes = pupils.map((pupil) => pupil.parentElement!)
    const movers = pupils.map((pupil) => ({
      x: gsap.quickTo(pupil, 'x', { duration: 0.4, ease: 'power3' }),
      y: gsap.quickTo(pupil, 'y', { duration: 0.4, ease: 'power3' }),
    }))
    let lastMove = 0

    const look = (targetX: number, targetY: number) => {
      eyes.forEach((eye, i) => {
        const rect = eye.getBoundingClientRect()
        const dx = targetX - (rect.left + rect.width / 2)
        const dy = targetY - (rect.top + rect.height / 2)
        const angle = Math.atan2(dy, dx)
        const reach = Math.min(rect.width * 0.24, Math.hypot(dx, dy) / 8)
        movers[i].x(Math.cos(angle) * reach)
        movers[i].y(Math.sin(angle) * reach)
      })
    }

    const lookAtField = () => {
      const rect = lookAt.current?.getBoundingClientRect()
      if (rect) look(rect.left + 40, rect.top + rect.height / 2)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      lastMove = performance.now()
      look(event.clientX, event.clientY)
    }

    const whenIdle = () => {
      if (performance.now() - lastMove > IDLE_MS) lookAtField()
    }

    let nextBlink: gsap.core.Tween | null = null
    const scheduleBlink = (delay: number) => {
      nextBlink = gsap.delayedCall(delay, () => {
        if (!prefersReducedMotion()) blink(eyes)
        scheduleBlink(BLINK_EVERY.min + Math.random() * BLINK_EVERY.spread)
      })
    }

    if (hasFinePointer()) window.addEventListener('pointermove', onPointerMove, { passive: true })
    gsap.ticker.add(whenIdle)
    scheduleBlink(4)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      gsap.ticker.remove(whenIdle)
      nextBlink?.kill()
    }
  }, [scope, lookAt])

  return {
    celebrate: () => {
      if (prefersReducedMotion() || !scope.current) return
      blink([...scope.current.querySelectorAll('.eyes__eye')], 2)
    },
  }
}
