import type { DexScreenerPriceResponse, PriceData } from '#shared/types/dexscreener'

const DEXSCREENER_API_URL = 'https://api.dexscreener.com/latest/dex/tokens'
const MAX_RETRIES = 3
const RETRY_DELAY = 1000

export class DexScreenerError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error,
  ) {
    super(message)
    this.name = 'DexScreenerError'
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getPrice(tokenAddress: string): Promise<PriceData[]> {
  if (!tokenAddress || typeof tokenAddress !== 'string') {
    throw new DexScreenerError('Invalid token address')
  }

  let lastError: Error | undefined

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await $fetch<DexScreenerPriceResponse>(
        `${DEXSCREENER_API_URL}/${tokenAddress}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!response.pairs || response.pairs.length === 0) {
        return []
      }

      return response.pairs.map((pair) => ({
        pairAddress: pair.pairAddress,
        priceUsd: pair.priceUsd,
        priceNative: pair.priceNative,
        volume24h: pair.volume?.h24 ?? 0,
        liquidity: pair.liquidity?.usd ?? 0,
        chainId: pair.chainId,
        dexId: pair.dexId,
      }))
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY * attempt)
      }
    }
  }

  throw new DexScreenerError(`Failed to fetch price after ${MAX_RETRIES} retries`, lastError)
}
