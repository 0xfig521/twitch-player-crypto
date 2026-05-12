import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  normalizeSentimentScore,
  shouldTriggerAnalysis,
  analyzeAndDecide,
} from '~/server/api/ai/reasoning'
import type { ReasoningInput, ReasoningContext } from '#shared/types/reasoning'

vi.mock('ai', () => ({
  generateObject: vi.fn(),
}))

vi.mock('@ai-sdk/google', () => ({
  google: vi.fn(() => 'mocked-model'),
}))

describe('AI Reasoning Engine', () => {
  describe('normalizeSentimentScore', () => {
    it('should return positive score for bullish sentiment', () => {
      const sentiment = {
        bullishScore: 5,
        bearishScore: 0,
        hypeLevel: 3,
        fearLevel: 0,
        overall: 'bullish' as const,
      }

      const score = normalizeSentimentScore(sentiment)

      expect(score).toBeGreaterThan(0)
      expect(score).toBeLessThanOrEqual(1)
    })

    it('should return negative score for bearish sentiment', () => {
      const sentiment = {
        bullishScore: 0,
        bearishScore: 5,
        hypeLevel: 0,
        fearLevel: 3,
        overall: 'bearish' as const,
      }

      const score = normalizeSentimentScore(sentiment)

      expect(score).toBeLessThan(0)
      expect(score).toBeGreaterThanOrEqual(-1)
    })

    it('should return zero for neutral sentiment (equal scores)', () => {
      const sentiment = {
        bullishScore: 2,
        bearishScore: 2,
        hypeLevel: 0,
        fearLevel: 0,
        overall: 'neutral' as const,
      }

      const score = normalizeSentimentScore(sentiment)

      expect(score).toBe(0)
    })

    it('should clamp score to [-1, 1] range for extreme bullish', () => {
      const extremeBullish = {
        bullishScore: 1000,
        bearishScore: 0,
        hypeLevel: 100,
        fearLevel: 0,
        overall: 'bullish' as const,
      }

      const score = normalizeSentimentScore(extremeBullish)

      expect(score).toBeLessThanOrEqual(1)
      expect(score).toBeGreaterThan(0)
    })

    it('should clamp score to [-1, 1] range for extreme bearish', () => {
      const extremeBearish = {
        bullishScore: 0,
        bearishScore: 1000,
        hypeLevel: 0,
        fearLevel: 100,
        overall: 'bearish' as const,
      }

      const score = normalizeSentimentScore(extremeBearish)

      expect(score).toBeGreaterThanOrEqual(-1)
      expect(score).toBeLessThan(0)
    })

    it('should handle zero scores', () => {
      const zeroSentiment = {
        bullishScore: 0,
        bearishScore: 0,
        hypeLevel: 0,
        fearLevel: 0,
        overall: 'neutral' as const,
      }

      const score = normalizeSentimentScore(zeroSentiment)

      expect(score).toBe(0)
    })

    it('should calculate correct score for mixed sentiment', () => {
      const mixedSentiment = {
        bullishScore: 7,
        bearishScore: 3,
        hypeLevel: 2,
        fearLevel: 1,
        overall: 'bullish' as const,
      }

      const score = normalizeSentimentScore(mixedSentiment)

      // (7 - 3) / (7 + 3 + 1) = 4 / 11 ≈ 0.36
      expect(score).toBeCloseTo(0.36, 1)
      expect(score).toBeGreaterThan(0)
    })
  })

  describe('shouldTriggerAnalysis', () => {
    it('should trigger when sentiment change exceeds threshold (positive)', () => {
      expect(shouldTriggerAnalysis(0.5, 0.8)).toBe(true)
      expect(shouldTriggerAnalysis(-0.3, 0.1)).toBe(true)
    })

    it('should not trigger when sentiment change is below threshold', () => {
      expect(shouldTriggerAnalysis(0.5, 0.6)).toBe(false)
      expect(shouldTriggerAnalysis(-0.2, -0.1)).toBe(false)
    })

    it('should trigger on threshold boundary (exactly 0.2 change)', () => {
      expect(shouldTriggerAnalysis(0.0, 0.2)).toBe(true)
      expect(shouldTriggerAnalysis(0.0, -0.2)).toBe(true)
    })

    it('should handle negative to positive transitions', () => {
      expect(shouldTriggerAnalysis(-0.5, 0.5)).toBe(true)
    })

    it('should not trigger for very small changes', () => {
      expect(shouldTriggerAnalysis(0.0, 0.1)).toBe(false)
      expect(shouldTriggerAnalysis(0.0, -0.1)).toBe(false)
      expect(shouldTriggerAnalysis(0.5, 0.55)).toBe(false)
    })

    it('should handle same score (no change)', () => {
      expect(shouldTriggerAnalysis(0.5, 0.5)).toBe(false)
      expect(shouldTriggerAnalysis(-0.3, -0.3)).toBe(false)
    })

    it('should handle extreme transitions', () => {
      expect(shouldTriggerAnalysis(-1, 1)).toBe(true)
      expect(shouldTriggerAnalysis(1, -1)).toBe(true)
    })
  })

  describe('analyzeAndDecide', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    it('should return BUY decision for bullish sentiment with positive price action', async () => {
      const mockDecision = {
        action: 'BUY' as const,
        reason: 'Strong bullish sentiment with positive price momentum',
        confidence: 0.85,
        targetToken: 'SOL',
        amount: 100,
      }

      vi.mocked(await import('ai')).generateObject.mockResolvedValueOnce({
        object: mockDecision,
      })

      const input: ReasoningInput = {
        sentimentScore: 0.7,
        sentimentResult: {
          bullishScore: 8,
          bearishScore: 2,
          hypeLevel: 5,
          fearLevel: 1,
          overall: 'bullish',
        },
        currentPrice: 150.5,
        priceChange24h: 12.5,
        volume24h: 5000000,
        liquidity: 10000000,
        portfolioState: {
          holdings: 0,
        },
      }

      const context: ReasoningContext = {
        tokenSymbol: 'SOL',
        tokenAddress: 'So11111111111111111111111111111111111111112',
        timestamp: Date.now(),
      }

      const result = await analyzeAndDecide(input, context)

      expect(result.action).toBe('BUY')
      expect(result.confidence).toBeGreaterThan(0.5)
      expect(result.reason).toBeTruthy()
    })

    it('should return SELL decision for bearish sentiment with negative price action', async () => {
      const mockDecision = {
        action: 'SELL' as const,
        reason: 'Bearish sentiment with fear increasing',
        confidence: 0.75,
        targetToken: 'SOL',
        amount: 50,
      }

      vi.mocked(await import('ai')).generateObject.mockResolvedValueOnce({
        object: mockDecision,
      })

      const input: ReasoningInput = {
        sentimentScore: -0.6,
        sentimentResult: {
          bullishScore: 2,
          bearishScore: 8,
          hypeLevel: 1,
          fearLevel: 6,
          overall: 'bearish',
        },
        currentPrice: 140.0,
        priceChange24h: -8.5,
        volume24h: 3000000,
        liquidity: 8000000,
        portfolioState: {
          holdings: 100,
          avgBuyPrice: 145.0,
          pnl: -3.45,
        },
      }

      const context: ReasoningContext = {
        tokenSymbol: 'SOL',
        tokenAddress: 'So11111111111111111111111111111111111111112',
        timestamp: Date.now(),
      }

      const result = await analyzeAndDecide(input, context)

      expect(result.action).toBe('SELL')
      expect(result.confidence).toBeGreaterThan(0.5)
    })

    it('should return HOLD decision for neutral sentiment', async () => {
      const mockDecision = {
        action: 'HOLD' as const,
        reason: 'Neutral market conditions, waiting for clearer signals',
        confidence: 0.6,
      }

      vi.mocked(await import('ai')).generateObject.mockResolvedValueOnce({
        object: mockDecision,
      })

      const input: ReasoningInput = {
        sentimentScore: 0.05,
        sentimentResult: {
          bullishScore: 3,
          bearishScore: 3,
          hypeLevel: 1,
          fearLevel: 1,
          overall: 'neutral',
        },
        currentPrice: 145.0,
        priceChange24h: 0.5,
        volume24h: 2000000,
        liquidity: 5000000,
        portfolioState: {
          holdings: 50,
          avgBuyPrice: 140.0,
          pnl: 3.57,
        },
      }

      const context: ReasoningContext = {
        tokenSymbol: 'SOL',
        tokenAddress: 'So11111111111111111111111111111111111111112',
        timestamp: Date.now(),
      }

      const result = await analyzeAndDecide(input, context)

      expect(result.action).toBe('HOLD')
    })

    it('should handle empty portfolio state', async () => {
      const mockDecision = {
        action: 'BUY' as const,
        reason: 'Good entry opportunity',
        confidence: 0.7,
      }

      vi.mocked(await import('ai')).generateObject.mockResolvedValueOnce({
        object: mockDecision,
      })

      const input: ReasoningInput = {
        sentimentScore: 0.4,
        sentimentResult: {
          bullishScore: 5,
          bearishScore: 1,
          hypeLevel: 3,
          fearLevel: 0,
          overall: 'bullish',
        },
        currentPrice: 100.0,
        priceChange24h: 5.0,
        volume24h: 1000000,
        liquidity: 2000000,
      }

      const context: ReasoningContext = {
        tokenSymbol: 'BONK',
        tokenAddress: 'DezXAZ8zQpJt8iZ4zQ3zQ2zQ1zQ0zQ9zQ8zQ7zQ6zQ5z',
        timestamp: Date.now(),
      }

      const result = await analyzeAndDecide(input, context)

      expect(result.action).toBe('BUY')
      expect(result.confidence).toBeGreaterThan(0)
    })

    it('should handle missing optional price data', async () => {
      const mockDecision = {
        action: 'HOLD' as const,
        reason: 'Insufficient price data',
        confidence: 0.4,
      }

      vi.mocked(await import('ai')).generateObject.mockResolvedValueOnce({
        object: mockDecision,
      })

      const input: ReasoningInput = {
        sentimentScore: 0.2,
        sentimentResult: {
          bullishScore: 4,
          bearishScore: 2,
          hypeLevel: 2,
          fearLevel: 1,
          overall: 'bullish',
        },
        currentPrice: 0.0001,
      }

      const context: ReasoningContext = {
        tokenSymbol: 'MEME',
        tokenAddress: 'memetoken123',
        timestamp: Date.now(),
      }

      const result = await analyzeAndDecide(input, context)

      expect(result).toHaveProperty('action')
      expect(result).toHaveProperty('reason')
      expect(result).toHaveProperty('confidence')
    })

    it('should calculate confidence within valid range', async () => {
      const mockDecision = {
        action: 'BUY' as const,
        reason: 'Test reason',
        confidence: 0.92,
      }

      vi.mocked(await import('ai')).generateObject.mockResolvedValueOnce({
        object: mockDecision,
      })

      const input: ReasoningInput = {
        sentimentScore: 0.8,
        sentimentResult: {
          bullishScore: 9,
          bearishScore: 1,
          hypeLevel: 7,
          fearLevel: 0,
          overall: 'bullish',
        },
        currentPrice: 50.0,
        priceChange24h: 25.0,
        volume24h: 10000000,
        liquidity: 50000000,
      }

      const context: ReasoningContext = {
        tokenSymbol: 'WIF',
        tokenAddress: 'wiftoken456',
        timestamp: Date.now(),
      }

      const result = await analyzeAndDecide(input, context)

      expect(result.confidence).toBeGreaterThanOrEqual(0)
      expect(result.confidence).toBeLessThanOrEqual(1)
    })
  })
})
