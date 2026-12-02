import { gsap, SplitText } from './gsap'
import { EASE, REVEAL_START } from './tokens'

type Target = string | Element | Element[]

/** Gatilho que dispara uma vez quando a seção entra na tela. */
export const onEnterOnce = (trigger: Element | null, start = REVEAL_START) => ({ trigger, start, once: true })

/** Palavras sobem de dentro de uma máscara, em sequência. */
export function revealWords(target: Target, trigger: Element | null, vars: gsap.TweenVars = {}) {
  const split = SplitText.create(target, { type: 'words', mask: 'words' })
  return gsap.from(split.words, {
    yPercent: 110,
    duration: 1,
    ease: EASE.out,
    stagger: 0.06,
    scrollTrigger: onEnterOnce(trigger),
    ...vars,
  })
}

/** Entrada simples (fade + leve subida) ao entrar na tela. */
export function revealUp(target: Target, trigger: Element | null, vars: gsap.TweenVars = {}) {
  return gsap.from(target, {
    y: 24,
    opacity: 0,
    duration: 0.9,
    ease: EASE.out,
    scrollTrigger: onEnterOnce(trigger),
    ...vars,
  })
}
