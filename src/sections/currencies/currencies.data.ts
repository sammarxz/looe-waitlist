export type Coin = {
  id: 'usd' | 'eur' | 'brl' | 'usdt'
  symbol: string
  /** Tamanho relativo à maior moeda. */
  scale: number
}

export const COINS: Coin[] = [
  { id: 'usd', symbol: 'US$', scale: 1 },
  { id: 'eur', symbol: '€', scale: 1 },
  { id: 'brl', symbol: 'R$', scale: 0.59 },
  { id: 'usdt', symbol: '₮', scale: 0.385 },
]
