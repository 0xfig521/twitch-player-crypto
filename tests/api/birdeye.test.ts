import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getPrice, BirdeyeError } from '~/server/api/data/birdeye'

const mockFetch = vi.fn()

vi.stubGlobal('$fetch', mockFetch)

describe('Birdeye API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.BIRDEYE_API_KEY = 'test-api-key'
  })

  describe('getPrice', () => {
    it('should throw error for invalid token address', async () => {
      await expect(getPrice('')).rejects.toThrow(BirdeyeError)
      await expect(getPrice(null as any)).rejects.toThrow(BirdeyeError)
    })

    it('should throw error when API key is missing', async () => {
      delete process.env.BIRDEYE_API_KEY
      await expect(getPrice('valid-address')).rejects.toThrow(
        'BIRDEYE_API_KEY environment variable is required',
      )
    })

    it('should return price data for valid token', async () => {
      const mockResponse = {
        success: true,
        data: {
          value: 100,
          valueUsd: 0.5,
          liquidity: 10000,
          volume24h: 5000,
          priceChange24h: 5,
          priceChange24hPercent: 10,
          marketCap: 100000,
        },
      }

      mockFetch.mockResolvedValueOnce(mockResponse)

      const result = await getPrice('valid-token-address')

      expect(result).toEqual({
        priceUsd: '0.5',
        priceNative: '100',
        volume24h: 5000,
        liquidity: 10000,
        priceChange24h: 5,
        priceChange24hPercent: 10,
        marketCap: 100000,
      })
    })

    it('should throw error for unsuccessful response', async () => {
      const mockResponse = {
        success: false,
        data: null,
      }

      mockFetch.mockResolvedValueOnce(mockResponse)

      await expect(getPrice('valid-address')).rejects.toThrow(
        'Birdeye API returned unsuccessful response',
      )
    })
  })
})
