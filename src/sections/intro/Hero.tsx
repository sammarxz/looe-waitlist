import { useState } from 'react'
import { EmailForm } from '@/components/EmailForm/EmailForm'
import { Flags } from '@/components/Flags/Flags'
import { Logo } from '@/components/Logo'
import { asset } from '@/lib/assets'
import { rememberEmail } from '@/lib/email'
import { scrollToId } from '@/lib/motion'
import { SECTION_ID } from '@/lib/sections'

const PROOF_AVATARS = [
  { initials: 'MA', color: '#0D1938' },
  { initials: 'JR', color: '#1C43FD' },
  { initials: 'CS', color: '#4F5883' },
  { initials: 'LP', color: '#8D96BE' },
]

function InlineIcon({ src, before = false }: { src: string; before?: boolean }) {
  return (
    <img
      className={`hero__icon${before ? ' hero__icon--before' : ''}`}
      src={asset(src)}
      alt=""
      width={64}
      height={64}
    />
  )
}

/** Cena 1: promessa, formulário e prova social. */
export function Hero() {
  const [joined, setJoined] = useState(false)

  const join = (email: string) => {
    rememberEmail(email)
    setJoined(true)
  }

  return (
    <div className="hero">
      <Logo className="hero__logo" />
      <h1 className="hero__title">Seu teto não é o Brasil.</h1>
      <p className="hero__lede">
        Você já sabe vender. Agora venda pra{' '}
        <span className="nowrap">
          gringa <Flags codes={['us', 'eu', 'pt', 'mx']} />
        </span>
        , receba em{' '}
        <span className="nowrap">
          dólar <InlineIcon src="icones/dolar.png" />
        </span>{' '}
        <span className="hero__soft">
          e veja o dinheiro cair{' '}
          <span className="nowrap">
            <InlineIcon src="icones/sem-trava.png" before /> sem trava
          </span>
          .
        </span>
      </p>

      <div className="hero__cta">
        {joined ? (
          <p className="hero__joined" role="status">
            Pronto, você está na lista.{' '}
            <button type="button" onClick={() => scrollToId(SECTION_ID.invite)}>
              Conte quanto você fatura e entre antes.
            </button>
          </p>
        ) : (
          <EmailForm onValid={join} />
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
        +500 experts na lista
      </p>
    </div>
  )
}
