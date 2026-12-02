import { CITIES, FALLBACK_PLACE, TIMEZONE_CITY, type Place } from './places'

const GEO_ENDPOINT = './api/geo'
const GEO_TIMEOUT_MS = 1200

/** `?cidade=caruaru` ou `#caruaru` força uma cidade (útil em apresentações). */
function fromUrl(): Place | null {
  const key = new URLSearchParams(location.search).get('cidade') ?? location.hash.slice(1)
  return CITIES[key] ?? null
}

function fromTimezone(): Place | null {
  const key = TIMEZONE_CITY[Intl.DateTimeFormat().resolvedOptions().timeZone]
  return key ? CITIES[key] : null
}

/** Cidade pelo IP (cabeçalhos da Vercel, ver api/geo.ts). */
async function fromEdge(): Promise<Place | null> {
  try {
    const res = await fetch(GEO_ENDPOINT, { signal: AbortSignal.timeout(GEO_TIMEOUT_MS) })
    if (!res.ok) return null
    const data: { city: string | null; lat?: number; lon?: number } = await res.json()
    return data.city && data.lat != null && data.lon != null
      ? { name: data.city, lat: data.lat, lon: data.lon }
      : null
  } catch {
    return null
  }
}

/** Palpite imediato, sem rede, para o primeiro render. */
export const guessPlace = (): Place => fromUrl() ?? fromTimezone() ?? FALLBACK_PLACE

/** Ordem de confiança: URL → IP → fuso horário → genérico. Só a cidade é usada; nada é guardado. */
export async function resolvePlace(): Promise<Place> {
  return fromUrl() ?? (await fromEdge()) ?? fromTimezone() ?? FALLBACK_PLACE
}
