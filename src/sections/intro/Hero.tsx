import { useState } from 'react'
import { EmailForm } from '@/components/EmailForm/EmailForm'
import { Flags } from '@/components/Flags/Flags'
import { Logo } from '@/components/Logo'
import { rememberEmail } from '@/lib/email'
import { INVITE_ERROR, requestInvite } from '@/lib/waitlist'

const PROOF_AVATARS = [
  { initials: 'MA', color: '#0D1938' },
  { initials: 'JR', color: '#1C43FD' },
  { initials: 'CS', color: '#4F5883' },
  { initials: 'LP', color: '#8D96BE' },
]

/** Cena 1: promessa, formulário e prova social. */
export function Hero() {
  const [joined, setJoined] = useState('')

  const join = async (email: string) => {
    const result = await requestInvite(email)
    if (result !== 'ok') return INVITE_ERROR[result]
    rememberEmail(email)
    setJoined(email)
  }

  return (
    <div className="hero">
      <Logo className="hero__logo" />
      <p className="hero__eyebrow">Vender para o mundo nunca foi o problema.</p>
      <h1 className="hero__title">Faltava a Looe.</h1>
      <p className="hero__lede">
        Construída a partir do que vem depois do básico, o que acontece quando a sua operação cruza{' '}
        <span className="nowrap">
          fronteiras <Flags codes={['us', 'eu', 'pt', 'mx']} />
        </span>{' '}
        <span className="hero__soft">
          muda de escala e passa a exigir mais do que um lugar para processar pagamento.
        </span>
      </p>

      <div className="hero__cta">
        {joined ? (
          <div className="hero__joined" role="status">
            <svg className="hero__joined-icon" viewBox="0 0 28 28" aria-hidden="true">
              <circle cx="14" cy="14" r="14" />
              <path d="m9 14.4 3.3 3.2L19 11" />
            </svg>
            <p>
              <strong>Pedido recebido</strong>
              Quando o seu acesso for liberado, avisamos em {joined}.
            </p>
          </div>
        ) : (
          <EmailForm onValid={join} submitLabel="Solicitar convite" />
        )}
      </div>

      <p className="hero__proof">
        <span className="hero__avatars" aria-hidden="true">
          {PROOF_AVATARS.map(({ initials, color }) => (
            <i key={initials} style={{ background: color }}>
              {initials}
            </i>
          ))}
        </span>
        +500 experts na lista de espera
      </p>
    </div>
  )
}
