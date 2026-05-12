import type { SentimentResult } from '#shared/types/sentiment'

// Bullish keywords with positive scores
const BULLISH_KEYWORDS: Record<string, number> = {
  BUY: 2,
  MOON: 3,
  PUMP: 2,
  LONG: 2,
  HODL: 1,
}

// Bearish keywords with negative scores (stored as positive for calculation)
const BEARISH_KEYWORDS: Record<string, number> = {
  SELL: 2,
  RUG: 5,
  DUMP: 3,
  EXIT: 2,
  SHORT: 2,
}

// Hype indicators
const HYPE_KEYWORDS: Record<string, number> = {
  MOON: 2,
  PUMP: 1,
  ROCKET: 2,
  LFG: 2,
  WAGMI: 2,
  GEM: 1,
}

// Fear indicators
const FEAR_KEYWORDS: Record<string, number> = {
  RUG: 3,
  DUMP: 2,
  SCAM: 3,
  REKT: 2,
  PAPER: 1,
  EXIT: 1,
}

export function analyzeSentiment(message: string): SentimentResult {
  const upperMessage = message.toUpperCase()
  const words = upperMessage.split(/\s+/)

  let bullishScore = 0
  let bearishScore = 0
  let hypeLevel = 0
  let fearLevel = 0

  // Calculate bullish score
  for (const [keyword, score] of Object.entries(BULLISH_KEYWORDS)) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    const matches = upperMessage.match(regex)
    if (matches) {
      bullishScore += score * matches.length
    }
  }

  // Calculate bearish score
  for (const [keyword, score] of Object.entries(BEARISH_KEYWORDS)) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    const matches = upperMessage.match(regex)
    if (matches) {
      bearishScore += score * matches.length
    }
  }

  // Calculate hype level
  for (const [keyword, score] of Object.entries(HYPE_KEYWORDS)) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    const matches = upperMessage.match(regex)
    if (matches) {
      hypeLevel += score * matches.length
    }
  }

  // Calculate fear level
  for (const [keyword, score] of Object.entries(FEAR_KEYWORDS)) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    const matches = upperMessage.match(regex)
    if (matches) {
      fearLevel += score * matches.length
    }
  }

  // Determine overall sentiment
  let overall: 'bullish' | 'bearish' | 'neutral'
  if (bullishScore > bearishScore) {
    overall = 'bullish'
  } else if (bearishScore > bullishScore) {
    overall = 'bearish'
  } else {
    overall = 'neutral'
  }

  return {
    bullishScore,
    bearishScore,
    hypeLevel,
    fearLevel,
    overall,
  }
}
