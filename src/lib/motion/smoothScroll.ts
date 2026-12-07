import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { prefersReducedMotion } from './media'

let lenis: Lenis | null = null

/** Scroll suave sincronizado com o ScrollTrigger. Desligado para quem pede menos movimento. */
export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  // Elemento sticky no fim da página (o convite revelado): a posição medida é a "presa",
  // não a real. O destino certo é o fim do documento.
  const isStickyEnd = getComputedStyle(target).position === 'sticky'
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
  if (lenis) lenis.scrollTo(isStickyEnd ? 'bottom' : target, { duration: 1.6 })
  else if (isStickyEnd) window.scrollTo({ top: document.documentElement.scrollHeight, behavior })
  else target.scrollIntoView({ behavior })
}
