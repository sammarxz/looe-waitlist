import { useId, useState, type FormEvent, type ReactNode, type RefObject } from 'react'
import { EMAIL_ERROR, isEmail } from '@/lib/email'
import './EmailForm.css'

type EmailFormProps = {
  /** `blue` sobre fundo claro; `navy` sobre fundo azul (botão escuro e textos claros). */
  tone?: 'blue' | 'navy'
  /** Texto de apoio abaixo do campo. Some quando há erro. */
  note?: string
  defaultValue?: string
  inputRef?: RefObject<HTMLInputElement | null>
  /** Campos extras dentro do mesmo formulário (ex.: faixa de faturamento). */
  children?: ReactNode
  /**
   * Chamado com um e-mail válido. Se devolver uma promessa, o campo mostra "Enviando pedido…"
   * até ela terminar; uma string devolvida vira a mensagem de erro do campo.
   */
  onValid: (email: string, data: FormData) => void | Promise<string | void>
  /** Texto do botão. */
  submitLabel?: string
}

/** Campo de e-mail + botão, com validação, envio e mensagem de erro acessível. */
export function EmailForm({
  tone = 'blue',
  note,
  defaultValue,
  inputRef,
  children,
  onValid,
  submitLabel = 'Quero meu convite',
}: EmailFormProps) {
  const id = useId()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    const email = data.get('email')?.toString().trim() ?? ''
    if (!isEmail(email)) {
      setError(email ? EMAIL_ERROR.invalid : EMAIL_ERROR.empty)
      inputRef?.current?.focus()
      return
    }
    setError('')
    const pending = onValid(email, data)
    if (!pending) return
    setSending(true)
    try {
      const failure = await pending
      if (failure) setError(failure)
    } finally {
      setSending(false)
    }
  }

  const message = error || note

  return (
    <form className={`email-form email-form--${tone}`} onSubmit={handleSubmit} noValidate aria-busy={sending}>
      <div className="email-form__field">
        <label className="sr-only" htmlFor={`${id}-email`}>
          Seu e-mail
        </label>
        <input
          ref={inputRef}
          id={`${id}-email`}
          className="email-form__input"
          name="email"
          type="email"
          placeholder="Seu melhor e-mail"
          autoComplete="email"
          defaultValue={defaultValue}
          readOnly={sending}
          aria-invalid={!!error}
          aria-describedby={message ? `${id}-note` : undefined}
          onInput={() => error && setError('')}
        />
        <button className={`email-form__button email-form__button--${tone}`} type="submit" disabled={sending}>
          {sending && <span className="email-form__spinner" aria-hidden="true" />}
          {sending ? 'Enviando pedido…' : submitLabel}
        </button>
      </div>
      {message && (
        <p
          id={`${id}-note`}
          className={`email-form__note${error ? ' email-form__note--error' : ''}`}
          role={error ? 'alert' : undefined}
        >
          {error && (
            <svg className="email-form__alert" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 4.6v4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="8" cy="11.2" r=".9" fill="currentColor" />
            </svg>
          )}
          {message}
        </p>
      )}
      {children}
    </form>
  )
}
