import type { ReactNode } from 'react'

type ChipProps = { tone?: 'success' | 'dark'; children: ReactNode }

/** Etiqueta pequena usada nas prévias dos recursos. */
export function Chip({ tone, children }: ChipProps) {
  return <span className={`feature__chip${tone ? ` feature__chip--${tone}` : ''}`}>{children}</span>
}
