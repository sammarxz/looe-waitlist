export type PayoutStep = {
  time: string
  status: string
  title: string
  description: string
  /** Mostra a bandeira de onde veio a venda. */
  showOrigin?: boolean
}

export const PAYOUT_AMOUNT = '€ 297,00'
export const HOLD_DAYS = 180

export const PAYOUT_STEPS: PayoutStep[] = [
  {
    time: 'Hoje, 14:32',
    status: 'Aprovada',
    title: 'Venda aprovada',
    description: 'Mentoria Escala, comprada por alguém em Lisboa.',
    showOrigin: true,
  },
  {
    time: 'Hoje, 14:33',
    status: 'Em processamento',
    title: 'Pagamento em conferência',
    description: 'A gente confere o pagamento e mostra cada etapa, sem caixa-preta.',
  },
  {
    time: '4 de dez',
    status: 'Previsto',
    title: 'Disponível pra saque',
    description: 'Cai na sua carteira em euro. Você saca quando quiser, na moeda que preferir.',
  },
]
