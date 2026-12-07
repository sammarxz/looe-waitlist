import { useRef } from 'react'
import { Flags } from '@/components/Flags/Flags'
import { SECTION_ID } from '@/lib/sections'
import { PAYOUT_AMOUNT, PAYOUT_STEPS, type PayoutStep } from './payout.data'
import { usePayoutScroll } from './usePayoutScroll'
import './payout.css'

function PayoutCard({ time, status, title, description, showOrigin }: PayoutStep) {
  return (
    <div className="payout-step__card">
      <div className="payout-step__head">
        <span className="payout-step__meta">
          <span className="payout-step__status">{status}</span>
          <time>{time}</time>
        </span>
        <span className="payout-step__amount">
          {showOrigin && <Flags codes={['pt']} ring="transparent" />}
          {PAYOUT_AMOUNT}
        </span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

/** Cena 4: "180 dias" riscado; depois, a linha do tempo de um repasse na Looe. */
export function Payout() {
  const root = useRef<HTMLElement>(null)
  usePayoutScroll(root)

  return (
    <section id={SECTION_ID.payout} ref={root} className="payout panel">
      <div className="stage">
        <div className="payout__problem">
          <h2>Seu dinheiro não deveria ficar preso.</h2>
          <p>Em muitas plataformas, parte do saldo fica retida por até 180 dias.</p>
        </div>
        <div className="payout__days" aria-hidden="true">
          <span>
            <span className="payout__days-count">0</span> dias
          </span>
          <i className="payout__strike" />
        </div>

        {/* resposta e linha do tempo formam um bloco centralizado na tela */}
        <div className="payout__solution">
          <h2 className="payout__answer">Na Looe, você vê quando cai antes de vender.</h2>
          <div className="payout__timeline">
            <div className="payout__track" aria-hidden="true">
              <i />
            </div>
            <ol className="payout__steps">
              {PAYOUT_STEPS.map((step) => (
                <li key={step.title} className="payout-step">
                  <span className="payout-step__dot" aria-hidden="true" />
                  <PayoutCard {...step} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
