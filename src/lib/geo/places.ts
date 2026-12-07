export type Coordinates = { lat: number; lon: number }
export type Place = Coordinates & { name: string | null }

export const LISBON: Place = { name: 'Lisboa', lat: 38.722, lon: -9.139 }
export const MIAMI: Place = { name: 'Miami', lat: 25.762, lon: -80.192 }

/** Sem cidade conhecida: a rota sai do centro do Brasil. */
export const FALLBACK_PLACE: Place = { name: null, lat: -15.794, lon: -47.883 }

export const CITIES: Record<string, Place> = {
  caruaru: { name: 'Caruaru', lat: -8.276, lon: -35.982 },
  fortaleza: { name: 'Fortaleza', lat: -3.732, lon: -38.527 },
  recife: { name: 'Recife', lat: -8.054, lon: -34.881 },
  salvador: { name: 'Salvador', lat: -12.977, lon: -38.501 },
  'sao-paulo': { name: 'São Paulo', lat: -23.551, lon: -46.633 },
  rio: { name: 'Rio de Janeiro', lat: -22.907, lon: -43.173 },
  bh: { name: 'Belo Horizonte', lat: -19.917, lon: -43.935 },
  brasilia: { name: 'Brasília', lat: -15.794, lon: -47.883 },
  curitiba: { name: 'Curitiba', lat: -25.429, lon: -49.271 },
  'porto-alegre': { name: 'Porto Alegre', lat: -30.035, lon: -51.218 },
  manaus: { name: 'Manaus', lat: -3.119, lon: -60.022 },
  belem: { name: 'Belém', lat: -1.456, lon: -48.49 },
  maceio: { name: 'Maceió', lat: -9.665, lon: -35.735 },
  natal: { name: 'Natal', lat: -5.795, lon: -35.209 },
  goiania: { name: 'Goiânia', lat: -16.686, lon: -49.265 },
  cuiaba: { name: 'Cuiabá', lat: -15.601, lon: -56.097 },
  // fora do Brasil, para testar a troca de destino
  lisboa: LISBON,
  porto: { name: 'Porto', lat: 41.158, lon: -8.629 },
}

/** Fuso horário do navegador → cidade mais provável. */
export const TIMEZONE_CITY: Record<string, keyof typeof CITIES> = {
  'America/Sao_Paulo': 'sao-paulo',
  'America/Fortaleza': 'fortaleza',
  'America/Recife': 'recife',
  'America/Bahia': 'salvador',
  'America/Belem': 'belem',
  'America/Manaus': 'manaus',
  'America/Maceio': 'maceio',
  'America/Cuiaba': 'cuiaba',
  'America/Araguaina': 'brasilia',
}
