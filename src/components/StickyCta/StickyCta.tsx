import { useEffect, useState } from 'react'
import { ScrollTrigger, scrollToId } from '@/lib/motion'
import { SECTION_ID } from '@/lib/sections'
import './StickyCta.css'

/** Atalho para o convite, visível do meio da página até a seção final. */
export function StickyCta() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: `#${SECTION_ID.currencies}`,
      start: 'top 80%',
      endTrigger: `#${SECTION_ID.invite}`,
      end: 'top 85%',
      onToggle: (self) => setVisible(self.isActive),
    })
    return () => trigger.kill()
  }, [])

  return (
    <button
      type="button"
      className={`sticky-cta${visible ? ' is-visible' : ''}`}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      onClick={() => scrollToId(SECTION_ID.invite)}
    >
      <span className="sticky-cta__dot" />
      Quero meu convite
    </button>
  )
}
