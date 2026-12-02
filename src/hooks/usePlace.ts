import { useEffect, useState } from 'react'
import { guessPlace, resolvePlace, type Place } from '@/lib/geo'

/** Cidade de quem acessa: palpite imediato, refinado pelo IP quando disponível. */
export function usePlace(): Place {
  const [place, setPlace] = useState<Place>(guessPlace)
  useEffect(() => {
    let active = true
    resolvePlace().then((p) => active && setPlace(p))
    return () => {
      active = false
    }
  }, [])
  return place
}
