/**
 * Pedido de convite simulado: o protótipo não tem back-end, então a resposta é decidida aqui,
 * com os mesmos casos do Figma (seção 01 · Landing · hero, "Campo de convite · estados").
 *
 * - Um e-mail já pedido nesta navegação volta como "já cadastrado".
 * - Um e-mail com "falha" (ex.: teste+falha@gmail.com) simula erro de envio.
 * - Mais de 5 pedidos em 1 minuto caem no limite de tentativas.
 */
export type InviteResult = 'ok' | 'duplicate' | 'failed' | 'limited'

const STORAGE_KEY = 'looe:lista'
const WINDOW_MS = 60_000
const MAX_ATTEMPTS = 5
const LATENCY_MS = 900

let attempts: number[] = []

const readList = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

const saveList = (list: string[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // storage indisponível: o pedido segue valendo só nesta página
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function requestInvite(rawEmail: string): Promise<InviteResult> {
  const email = rawEmail.trim().toLowerCase()
  const now = Date.now()
  attempts = attempts.filter((t) => now - t < WINDOW_MS)
  attempts.push(now)

  await wait(LATENCY_MS)

  if (attempts.length > MAX_ATTEMPTS) return 'limited'
  if (email.includes('falha')) return 'failed'
  const list = readList()
  if (list.includes(email)) return 'duplicate'
  saveList([...list, email])
  return 'ok'
}

/** Textos do redator para cada resposta que não é sucesso. */
export const INVITE_ERROR: Record<Exclude<InviteResult, 'ok'>, string> = {
  duplicate: 'Esse e-mail já está na lista. O aviso de acesso chega nele.',
  failed: 'Não conseguimos registrar seu pedido agora. Tente de novo em alguns segundos.',
  limited: 'Foram muitas tentativas seguidas. Tente de novo em 1 minuto.',
}
