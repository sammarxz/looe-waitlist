const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const STORAGE_KEY = 'looe:email'

export const EMAIL_ERROR = 'Digite um e-mail válido, tipo nome@email.com.'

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
