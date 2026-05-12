export interface BirdeyePriceResponse {
  success: boolean
  data: {
    value: number
    valueUsd: number
    priceChange24h: number
    priceChange24hPercent: number
    liquidity: number
    volume24h: number
    marketCap: number
  }
}

export interface BirdeyePriceData {
  priceUsd: string
  priceNative: string
  volume24h: number
  liquidity: number
  priceChange24h: number
  priceChange24hPercent: number
  marketCap: number
}
