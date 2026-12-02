import { REVENUE_BANDS } from './invite.data'

export const REVENUE_FIELD = 'faturamento'

/** Pergunta opcional de faturamento, em pílulas de rádio. */
export function RevenueBands() {
  return (
    <fieldset className="revenue">
      <legend>
        <b>Quanto você fatura por mês?</b>
        <span>Opcional. Ajuda a priorizar o seu convite, e ninguém mais vê.</span>
      </legend>
      <div className="revenue__bands">
        {REVENUE_BANDS.map((band) => (
          <label key={band} className="revenue__band">
            <input type="radio" name={REVENUE_FIELD} value={band} />
            <span>{band}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
