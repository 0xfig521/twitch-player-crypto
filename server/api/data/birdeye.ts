import type { BirdeyePriceData, BirdeyePriceResponse } from '#shared/types/birdeye'

const BIRDEYE_API_URL = 'https://public-api.birdeye.so/defi/price'
const RATE_LIMIT_DELAY = 1000 // 1 rps for free tier

export class BirdeyeError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error,
  ) {
    super(message)
    this.name = 'BirdeyeError'
  }
}

let lastRequestTime = 0

async function enforceRateLimit(): Promise<void> {
  const now = Date.now()
  const timeSinceLastRequest = now - lastRequestTime

  if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
    await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_DELAY - timeSinceLastRequest))
  }

  lastRequestTime = Date.now()
}

export async function getPrice(tokenAddress: string): Promise<BirdeyePriceData> {
  if (!tokenAddress || typeof tokenAddress !== 'string') {
    throw new BirdeyeError('Invalid token address')
  }

  const apiKey = process.env.BIRDEYE_API_KEY

  if (!apiKey) {
    throw new BirdeyeError('BIRDEYE_API_KEY environment variable is required')
  }

  await enforceRateLimit()

  try {
    const response = await $fetch<BirdeyePriceResponse>(
      `${BIRDEYE_API_URL}?address=${tokenAddress}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'X-API-KEY': apiKey,
        },
      },
    )

    if (!response.success || !response.data) {
      throw new BirdeyeError('Birdeye API returned unsuccessful response')
    }

    const data = response.data

    return {
      priceUsd: data.valueUsd.toString(),
      priceNative: data.value.toString(),
      volume24h: data.volume24h ?? 0,
      liquidity: data.liquidity ?? 0,
      priceChange24h: data.priceChange24h ?? 0,
      priceChange24hPercent: data.priceChange24hPercent ?? 0,
      marketCap: data.marketCap ?? 0,
    }
  } catch (error) {
    if (error instanceof BirdeyeError) {
      throw error
    }
    throw new BirdeyeError(
      'Failed to fetch price from Birdeye',
      error instanceof Error ? error : new Error(String(error)),
    )
  }
}
