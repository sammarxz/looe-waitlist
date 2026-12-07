import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { EmailForm } from '@/components/EmailForm/EmailForm'
import { Footer } from '@/components/Footer/Footer'
import { recallEmail } from '@/lib/email'
import { EASE, gsap, onEnterOnce, revealUp, SplitText } from '@/lib/motion'
import { SECTION_ID, STACK_ID } from '@/lib/sections'
import { Eyes } from './Eyes'
import { REVENUE_FIELD, RevenueBands } from './RevenueBands'
import { useEyes } from './useEyes'
import { useStickyReveal } from './useStickyReveal'
import './invite.css'

type Signup = { email: string; band?: string }

/**
 * O convite fica preso atrás da pilha de seções; a medida dele mesmo não serve de gatilho.
 * As entradas disparam quando a pilha já subiu ~40% da tela.
 */
const REVEAL_START = 'bottom 60%'

/** Cena 6: "Fica de oolho." Os olhos seguem o cursor e olham o campo quando ele para. */
export function Invite() {
  const root = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [signup, setSignup] = useState<Signup | null>(null)
  const { celebrate } = useEyes(root, input)
  useStickyReveal(root)

  useGSAP(
    () => {
      const trigger = document.getElementById(STACK_ID)
      const title = SplitText.create('.invite__word', { type: 'chars' })
      gsap.from(title.chars, {
        yPercent: 60,
        opacity: 0,
        duration: 0.9,
        ease: EASE.out,
        stagger: 0.03,
        scrollTrigger: onEnterOnce(trigger, REVEAL_START),
      })
      gsap.from('.eyes__eye', {
        scaleY: 0.1,
        duration: 0.5,
        ease: EASE.out,
        delay: 0.35,
        stagger: 0.06,
        scrollTrigger: onEnterOnce(trigger, REVEAL_START),
      })
      revealUp('.invite__lede, .invite__form', trigger, {
        y: 18,
        delay: 0.3,
        stagger: 0.1,
        scrollTrigger: onEnterOnce(trigger, REVEAL_START),
      })
    },
    { scope: root },
  )

  const join = (email: string, data: FormData) => {
    setSignup({ email, band: data.get(REVENUE_FIELD)?.toString() })
    celebrate()
  }

  return (
    <section id={SECTION_ID.invite} ref={root} className="invite panel">
      <h2 className="invite__title">
        <span className="invite__word">Fica de</span> <Eyes />
        <span className="invite__word">lho.</span>
      </h2>
      <p className="invite__lede">
        A Looe abre em breve. <b>Os convites saem por ordem, e quem fatura mais entra antes.</b>
      </p>

      <div className="invite__form">
        {signup ? (
          <div className="invite__done" role="status">
            <p>Você está na lista.</p>
            <small>
              O convite chega em {signup.email}
              {signup.band ? `. Faixa: ${signup.band}.` : '.'}
            </small>
          </div>
        ) : (
          <EmailForm
            tone="navy"
            inputRef={input}
            defaultValue={recallEmail()}
            note="Um e-mail com o seu convite. Nada de spam."
            onValid={join}
          >
            <RevenueBands />
          </EmailForm>
        )}
      </div>

      <Footer />
    </section>
  )
}
