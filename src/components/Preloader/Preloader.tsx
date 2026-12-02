import { useLayoutEffect, useRef } from 'react'
import { Logo } from '@/components/Logo'
import { EASE, gsap, prefersReducedMotion } from '@/lib/motion'
import './Preloader.css'

const SEEN_KEY = 'looe:intro'
const FONT_TIMEOUT_MS = 1500

const alreadySeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // sem storage: a abertura volta a aparecer, sem prejuízo
  }
}

type PreloaderProps = { onReveal: () => void }

/** Cortina azul com o logo. Só na primeira visita da sessão; quem pede menos movimento não vê. */
export function Preloader({ onReveal }: PreloaderProps) {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const curtain = root.current
    if (!curtain) return
    if (alreadySeen() || prefersReducedMotion()) {
      curtain.remove()
      onReveal()
      return
    }

    document.body.classList.add('is-loading')
    const fontsReady = Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS)),
    ])

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })
      tl.from('.preloader__logo', { opacity: 0, y: 10, scale: 0.96, duration: 0.6, ease: EASE.out })
        .to('.preloader__bar span', { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.1)
        .addLabel('exit', '+=0.1')
        .to(
          '.preloader__logo, .preloader__bar',
          { y: -24, opacity: 0, duration: 0.45, ease: 'power3.in' },
          'exit',
        )
        .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'power4.inOut' }, 'exit+=0.1')
        .call(
          () => {
            document.body.classList.remove('is-loading')
            markSeen()
            onReveal()
          },
          [],
          'exit+=0.45',
        )
        .call(() => curtain.remove())
      fontsReady.then(() => tl.play())
    }, curtain)

    return () => {
      ctx.revert()
      document.body.classList.remove('is-loading')
    }
  }, [onReveal])

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <Logo className="preloader__logo" width={132} />
      <span className="preloader__bar">
        <span />
      </span>
    </div>
  )
}
