import { useEffect, useState } from 'react'
import { ScrollTrigger, scrollToId } from '@/lib/motion'
import { SECTION_ID, STACK_ID } from '@/lib/sections'
import './StickyCta.css'

/** Altura do centro do botão a partir da base da tela (bottom 22px + metade de 48px). */
const BUTTON_LINE = 'bottom-=46'

/** Seções com fundo navy, igual ao do botão: sobre elas o botão fica azul para não sumir. */
const DARK_SECTIONS = [SECTION_ID.payout]

/** Atalho para o convite, visível do meio da página até a seção final. */
export function StickyCta() {
  const [visible, setVisible] = useState(false)
  const [onDark, setOnDark] = useState(false)

  useEffect(() => {
    const triggers = [
      ScrollTrigger.create({
        trigger: `#${SECTION_ID.currencies}`,
        start: 'top 80%',
        // o convite fica preso atrás da pilha: o botão some quando a pilha começa a subir
        endTrigger: `#${STACK_ID}`,
        end: 'bottom 85%',
        onToggle: (self) => setVisible(self.isActive),
      }),
      ...DARK_SECTIONS.map((id) =>
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: `top ${BUTTON_LINE}`,
          end: `bottom ${BUTTON_LINE}`,
          onToggle: (self) => setOnDark(self.isActive),
        }),
      ),
    ]
    return () => triggers.forEach((trigger) => trigger.kill())
  }, [])

  const state = `${visible ? ' is-visible' : ''}${onDark ? ' is-on-dark' : ''}`

  return (
    <button
      type="button"
      className={`sticky-cta${state}`}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      onClick={() => scrollToId(SECTION_ID.invite)}
    >
      <span className="sticky-cta__dot" />
      Quero meu convite
    </button>
  )
}
