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
  onValid: (email: string, data: FormData) => void
  /** Texto do botão. */
  submitLabel?: string
}

/** Campo de e-mail + botão "Quero meu convite", com validação e mensagem de erro acessível. */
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = data.get('email')?.toString().trim() ?? ''
    if (!isEmail(email)) {
      setError(EMAIL_ERROR)
      inputRef?.current?.focus()
      return
    }
    setError('')
    onValid(email, data)
  }

  const message = error || note

  return (
    <form className={`email-form email-form--${tone}`} onSubmit={handleSubmit} noValidate>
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
          aria-invalid={!!error}
          aria-describedby={message ? `${id}-note` : undefined}
        />
        <button className={`email-form__button email-form__button--${tone}`} type="submit">
          {submitLabel}
        </button>
      </div>
      {message && (
        <p
          id={`${id}-note`}
          className={`email-form__note${error ? ' email-form__note--error' : ''}`}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
      {children}
    </form>
  )
}
