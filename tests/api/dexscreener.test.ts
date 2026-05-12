import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { getPrice, DexScreenerError } from '~/server/api/data/dexscreener'

// Mock $fetch
vi.stubGlobal('$fetch', vi.fn())

describe('DexScreener API', () => {
  const mockTokenAddress = 'So11111111111111111111111111111111111111112'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('getPrice', () => {
    it('should return price data for valid token address', async () => {
      const mockResponse = {
        schemaVersion: '1.0.0',
        pairs: [
          {
            pairAddress: 'pair123',
            chainId: 'solana',
            dexId: 'raydium',
            url: 'https://dexscreener.com',
            labels: [],
            baseToken: {
              address: mockTokenAddress,
              name: 'Wrapped SOL',
              symbol: 'SOL',
            },
            quoteToken: {
              address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEQG',
              name: 'USD Coin',
              symbol: 'USDC',
            },
            priceUsd: '150.50',
            priceNative: '150.25',
            txns: {
              h24: { buys: 100, sells: 50 },
            },
            volume: {
              h24: 1000000,
            },
            liquidity: {
              usd: 5000000,
              base: 10000,
              quote: 500000,
            },
            fdv: 100000000,
            pairCreatedAt: 1234567890,
          },
        ],
      }

      vi.mocked($fetch).mockResolvedValueOnce(mockResponse)

      const result = await getPrice(mockTokenAddress)

      expect(result).toHaveLength(1)
      expect(result[0]).toEqual({
        pairAddress: 'pair123',
        priceUsd: '150.50',
        priceNative: '150.25',
        volume24h: 1000000,
        liquidity: 5000000,
        chainId: 'solana',
        dexId: 'raydium',
      })
    })

    it('should return empty array for token with no pairs', async () => {
      const mockResponse = {
        schemaVersion: '1.0.0',
        pairs: [],
      }

      vi.mocked($fetch).mockResolvedValueOnce(mockResponse)

      const result = await getPrice(mockTokenAddress)

      expect(result).toEqual([])
    })

    it('should throw error for invalid token address', async () => {
      await expect(getPrice('')).rejects.toThrow(DexScreenerError)
      await expect(getPrice('')).rejects.toThrow('Invalid token address')
    })

    it('should retry on failure', async () => {
      const mockResponse = {
        schemaVersion: '1.0.0',
        pairs: [
          {
            pairAddress: 'pair123',
            chainId: 'solana',
            dexId: 'raydium',
            url: 'https://dexscreener.com',
            labels: [],
            baseToken: {
              address: mockTokenAddress,
              name: 'Wrapped SOL',
              symbol: 'SOL',
            },
            quoteToken: {
              address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEQG',
              name: 'USD Coin',
              symbol: 'USDC',
            },
            priceUsd: '150.50',
            priceNative: '150.25',
            txns: {
              h24: { buys: 100, sells: 50 },
            },
            volume: {
              h24: 1000000,
            },
            liquidity: {
              usd: 5000000,
              base: 10000,
              quote: 500000,
            },
            fdv: 100000000,
            pairCreatedAt: 1234567890,
          },
        ],
      }

      vi.mocked($fetch)
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(mockResponse)

      const result = await getPrice(mockTokenAddress)

      expect(result).toHaveLength(1)
      expect(vi.mocked($fetch)).toHaveBeenCalledTimes(2)
    })

    it('should throw error after max retries', async () => {
      vi.mocked($fetch).mockRejectedValue(new Error('Network error'))

      await expect(getPrice(mockTokenAddress)).rejects.toThrow(
        'Failed to fetch price after 3 retries',
      )
      expect(vi.mocked($fetch)).toHaveBeenCalledTimes(3)
    })
  })
})
