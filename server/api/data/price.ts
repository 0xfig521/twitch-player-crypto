import { getPrice as getDexScreenerPrice } from './dexscreener'
import { getPrice as getBirdeyePrice } from './birdeye'
import type { PriceData } from '#shared/types/dexscreener'
import type { BirdeyePriceData } from '#shared/types/birdeye'

export interface UnifiedPriceData {
  source: 'dexscreener' | 'birdeye'
  priceUsd: string
  priceNative?: string
  volume24h: number
  liquidity: number
  chainId?: string
  dexId?: string
  priceChange24h?: number
  priceChange24hPercent?: number
  marketCap?: number
}

export async function getPriceWithFallback(tokenAddress: string): Promise<UnifiedPriceData> {
  try {
    const dexScreenerPrices = await getDexScreenerPrice(tokenAddress)

    if (dexScreenerPrices && dexScreenerPrices.length > 0) {
      const price = dexScreenerPrices[0]
      return {
        source: 'dexscreener',
        priceUsd: price.priceUsd,
        priceNative: price.priceNative,
        volume24h: price.volume24h,
        liquidity: price.liquidity,
        chainId: price.chainId,
        dexId: price.dexId,
      }
    }
  } catch (error) {
    console.warn('DexScreener failed, falling back to Birdeye:', error)
  }

  try {
    const birdeyePrice = await getBirdeyePrice(tokenAddress)
    return {
      source: 'birdeye',
      priceUsd: birdeyePrice.priceUsd,
      priceNative: birdeyePrice.priceNative,
      volume24h: birdeyePrice.volume24h,
      liquidity: birdeyePrice.liquidity,
      priceChange24h: birdeyePrice.priceChange24h,
      priceChange24hPercent: birdeyePrice.priceChange24hPercent,
      marketCap: birdeyePrice.marketCap,
    }
  } catch (error) {
    throw new Error(`Both DexScreener and Birdeye failed for token ${tokenAddress}`)
  }
}
