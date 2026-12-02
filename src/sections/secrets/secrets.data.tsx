import type { ReactNode } from 'react'
import { Flags, type FlagCode } from '@/components/Flags/Flags'
import { Chip } from './Chip'

export type Secret = {
  joke: string
  title: string
  description: string
  /** Notificação de exemplo que aparece no card. */
  widget: { flags: FlagCode[]; title: string; detail: string; time: string }
}

export const SECRETS: Secret[] = [
  {
    joke: 'Não foi dessa vez: você não ganhou um iPhone.',
    title: 'Mas enquanto você dormia, alguém em Lisboa comprou.',
    description: 'Às 7h, a Looe te manda o resumo do que vendeu lá fora durante a noite. Você só confere.',
    widget: {
      flags: ['pt', 'us'],
      title: 'Bom dia. Enquanto você dormia:',
      detail: '3 vendas lá fora, € 891,00',
      time: '07:00',
    },
  },
  {
    joke: 'Não foi dessa vez: nada de viagem pra Disney.',
    title: 'Mas a Looe te diz pra qual país vender depois.',
    description: 'Olhando suas vendas e visitas, a Looe aponta onde o seu produto tem mais chance lá fora.',
    widget: {
      flags: ['mx'],
      title: 'Próximo país pra escalar: México',
      detail: 'seu checkout já recebe visitas de lá',
      time: 'agora',
    },
  },
  {
    joke: 'Não foi dessa vez: nem um vale-pizza.',
    title: 'Mas achou o dinheiro que estava ficando na mesa.',
    description:
      'A Looe mostra quanto você deixa de ganhar com Pix não pago, cartão recusado e checkout sem tradução.',
    widget: {
      flags: ['br'],
      title: 'Raio-X de novembro',
      detail: 'R$ 4.320 que dá pra recuperar',
      time: 'nov',
    },
  },
]

export type Feature = { title: string; description: string; preview: ReactNode }

export const FEATURES: Feature[] = [
  {
    title: 'Checkout no idioma de quem compra',
    description: 'Português, inglês ou espanhol, pelo país do comprador.',
    preview: (
      <>
        <Flags codes={['br', 'us', 'es']} ring="#fff" />
        Olá · Hello · Hola
      </>
    ),
  },
  {
    title: 'Venda que falhou volta sozinha',
    description: 'Pix e cartão que não concluíram são lembrados por e-mail e WhatsApp.',
    preview: (
      <>
        <Chip tone="success">Recuperada</Chip>
        Pix de R$ 497 · 2ª tentativa
      </>
    ),
  },
  {
    title: 'A origem de cada venda',
    description: 'Do anúncio ao pagamento, sem configurar nada.',
    preview: (
      <>
        <Chip>Meta Ads</Chip>→<Chip>Checkout</Chip>→<Chip tone="dark">€ 297</Chip>
      </>
    ),
  },
]
