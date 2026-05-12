export interface DexScreenerPair {
  pairAddress: string
  chainId: string
  dexId: string
  url: string
  labels: string[]
  baseToken: {
    address: string
    name: string
    symbol: string
  }
  quoteToken: {
    address: string
    name: string
    symbol: string
  }
  priceUsd: string
  priceNative: string
  txns: {
    h24: {
      buys: number
      sells: number
    }
  }
  volume: {
    h24: number
  }
  liquidity: {
    usd: number
    base: number
    quote: number
  }
  fdv: number
  pairCreatedAt: number
}

export interface DexScreenerPriceResponse {
  schemaVersion: string
  pairs: DexScreenerPair[]
}

export interface PriceData {
  pairAddress: string
  priceUsd: string
  priceNative: string
  volume24h: number
  liquidity: number
  chainId: string
  dexId: string
}
