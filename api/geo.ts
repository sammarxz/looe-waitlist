// Vercel Edge Function: devolve a cidade aproximada de quem acessa, pelo IP.
// Usa só os cabeçalhos que a Vercel já injeta. Nada é guardado.
export const config = { runtime: 'edge' }

export default function handler(req: Request): Response {
  const h = req.headers
  const city = h.get('x-vercel-ip-city')
  const lat = Number(h.get('x-vercel-ip-latitude'))
  const lon = Number(h.get('x-vercel-ip-longitude'))
  const country = h.get('x-vercel-ip-country')
  const body =
    city && Number.isFinite(lat) && Number.isFinite(lon)
      ? { city: decodeURIComponent(city), lat, lon, country }
      : { city: null }
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  })
}
