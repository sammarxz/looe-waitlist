import { useEffect, useRef } from 'react'
import { gsap, hasFinePointer } from '@/lib/motion'
import './Cursor.css'

const OFFSET = 18

/**
 * Rótulo que acompanha o mouse sobre áreas com `data-cursor="Rótulo"`.
 * Só com mouse; o cursor nativo continua visível.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || !label.current || !hasFinePointer()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' })
    let current = ''

    const show = (text: string) => {
      if (text === current) return
      current = text
      if (text) label.current!.textContent = text
      el.classList.toggle('is-visible', !!text)
    }

    const onMove = (event: PointerEvent) => {
      xTo(event.clientX + OFFSET)
      yTo(event.clientY + OFFSET)
      const target = (event.target as Element | null)?.closest<HTMLElement>('[data-cursor]')
      show(target?.dataset.cursor ?? '')
    }
    // no scroll, o alvo muda sem o mouse se mexer: esconde até o próximo movimento
    const onScroll = () => show('')

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div ref={root} className="cursor-label" aria-hidden="true">
      <span ref={label} />
    </div>
  )
}
