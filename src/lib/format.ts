const kmFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })

export const formatKm = (km: number) => `${kmFormatter.format(Math.round(km))} km`
