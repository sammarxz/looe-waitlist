import { useLayoutEffect, type RefObject } from 'react'

const STICKY_CLASS = 'invite--reveal'
/** Folga para arredondamentos de subpixel. */
const TOLERANCE_PX = 2

/**
 * Liga o sticky reveal só quando o convite cabe inteiro na tela.
 * Mais alto que a tela (celular, janela baixa), ele ficaria com o topo escondido: aí rola normal.
 */
export function useStickyReveal(scope: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = scope.current
    if (!el) return
    const update = () => {
      el.classList.toggle(STICKY_CLASS, el.offsetHeight <= window.innerHeight + TOLERANCE_PX)
    }
    const resize = new ResizeObserver(update)
    resize.observe(el)
    window.addEventListener('resize', update)
    update()
    return () => {
      resize.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [scope])
}
