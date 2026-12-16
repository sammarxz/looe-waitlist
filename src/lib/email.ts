const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const STORAGE_KEY = 'looe:email'

/** Textos do redator para o campo de convite (Figma: Campo de convite · estados). */
export const EMAIL_ERROR = {
  empty: 'Digite um e-mail para pedir o convite.',
  invalid: 'Esse e-mail parece incompleto. Confira se tem @ e o domínio, como em nome@gmail.com.',
}

export const isEmail = (value: string) => EMAIL_PATTERN.test(value.trim())

/** Guarda o e-mail na sessão para o formulário final já vir preenchido. */
export function rememberEmail(value: string) {
  try {
    sessionStorage.setItem(STORAGE_KEY, value)
  } catch {
    // storage indisponível (modo privado, iframe): segue sem lembrar
  }
}

export function recallEmail() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}
