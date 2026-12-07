import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { revealWords } from '@/lib/motion'
import { SECTION_ID } from '@/lib/sections'
import { COINS } from './currencies.data'
import { useCoinPhysics } from './useCoinPhysics'
import './currencies.css'

/** Cena 3: as moedas em que dá pra receber, com física de verdade. */
export function Currencies() {
  const root = useRef<HTMLElement>(null)
  useCoinPhysics(root, COINS)

  useGSAP(
    () => {
      revealWords('.currencies__title span', root.current)
    },
    { scope: root },
  )

  return (
    <section
      id={SECTION_ID.currencies}
      ref={root}
      className="currencies panel"
      aria-label="Moedas em que você pode receber"
    >
      <div className="currencies__copy">
        <h2 className="currencies__title">
          <span>Fature lá fora.</span>
          <span className="currencies__subtitle">Receba em dólar, euro,</span>
          <span className="currencies__subtitle">USDT ou real.</span>
        </h2>
      </div>
      {COINS.map(({ id, symbol }) => (
        <div key={id} className={`coin coin--${id}`} data-cursor="Arraste" aria-hidden="true">
          <span>{symbol}</span>
        </div>
      ))}
    </section>
  )
}
