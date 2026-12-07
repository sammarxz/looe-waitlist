import { distanceKm } from './distance'
import { LISBON, MIAMI, type Place } from './places'

/** Abaixo disso a rota não parece "longe" e a copy perde o sentido. */
export const MIN_ROUTE_KM = 3000

/** Destinos em ordem de preferência: Lisboa é a vitrine; Miami cobre quem está na Europa ou perto dela. */
export const DESTINATIONS: Place[] = [LISBON, MIAMI]

/** Primeiro destino que fica longe de quem acessa; se nenhum ficar, o mais distante. */
export function pickDestination(origin: Place): Place {
  return (
    DESTINATIONS.find((place) => distanceKm(origin, place) >= MIN_ROUTE_KM) ??
    DESTINATIONS.reduce((far, place) => (distanceKm(origin, place) > distanceKm(origin, far) ? place : far))
  )
}
