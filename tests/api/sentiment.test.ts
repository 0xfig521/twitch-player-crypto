import { describe, it, expect } from 'vitest'
import { analyzeSentiment } from '~/server/api/sentiment'

describe('Sentiment Analysis', () => {
  describe('analyzeSentiment', () => {
    it('should return bullish sentiment for BUY DOG TO MOON', () => {
      const result = analyzeSentiment('BUY DOG TO MOON')

      expect(result.bullishScore).toBe(5)
      expect(result.bearishScore).toBe(0)
      expect(result.overall).toBe('bullish')
    })

    it('should return bearish sentiment for SELL NOW RUG ALERT', () => {
      const result = analyzeSentiment('SELL NOW RUG ALERT')

      expect(result.bullishScore).toBe(0)
      expect(result.bearishScore).toBe(7)
      expect(result.overall).toBe('bearish')
    })

    it('should return neutral sentiment for equal scores', () => {
      const result = analyzeSentiment('BUY SELL')

      expect(result.bullishScore).toBe(2)
      expect(result.bearishScore).toBe(2)
      expect(result.overall).toBe('neutral')
    })

    it('should return neutral sentiment for empty message', () => {
      const result = analyzeSentiment('')

      expect(result.bullishScore).toBe(0)
      expect(result.bearishScore).toBe(0)
      expect(result.overall).toBe('neutral')
    })

    it('should handle case insensitivity', () => {
      const result = analyzeSentiment('buy dog to moon')

      expect(result.bullishScore).toBe(5)
      expect(result.overall).toBe('bullish')
    })

    it('should count multiple occurrences of same keyword', () => {
      const result = analyzeSentiment('BUY BUY BUY')

      expect(result.bullishScore).toBe(6)
      expect(result.overall).toBe('bullish')
    })

    it('should calculate hype level correctly', () => {
      const result = analyzeSentiment('MOON ROCKET LFG')

      expect(result.hypeLevel).toBe(6)
    })

    it('should calculate fear level correctly', () => {
      const result = analyzeSentiment('RUG DUMP SCAM')

      expect(result.fearLevel).toBe(8)
    })

    it('should handle mixed sentiment keywords', () => {
      const result = analyzeSentiment('HODL but watch for RUG')

      expect(result.bullishScore).toBe(1)
      expect(result.bearishScore).toBe(5)
      expect(result.overall).toBe('bearish')
    })

    it('should respond within 2 seconds', async () => {
      const start = performance.now()
      analyzeSentiment('BUY DOG TO MOON PUMP IT RUG ALERT SELL EXIT')
      const duration = performance.now() - start

      expect(duration).toBeLessThan(2000)
    })
  })
})
