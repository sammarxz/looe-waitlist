import type { CSSProperties } from 'react'
import { FLAG_ARTWORK, type FlagCode } from './artwork'
import './Flags.css'

type FlagsProps = {
  codes: FlagCode[]
  /** Cor do contorno entre bandeiras sobrepostas (normalmente, a cor do fundo). */
  ring?: string
}

/** Bandeiras redondas e sobrepostas, no tamanho da fonte (1em). */
export function Flags({ codes, ring }: FlagsProps) {
  const style = ring ? ({ '--flag-ring': ring } as CSSProperties) : undefined
  return (
    <span className="flags" style={style} aria-hidden="true">
      {codes.map((code) => (
        <svg key={code} className="flags__flag" viewBox="0 0 20 20">
          {FLAG_ARTWORK[code]}
        </svg>
      ))}
    </span>
  )
}

export type { FlagCode }
