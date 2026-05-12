export interface AIReasoningDecision {
  action: 'BUY' | 'SELL' | 'HOLD'
  reason: string
  confidence: number
  targetToken?: string
  amount?: number
}

export interface ReasoningInput {
  sentimentScore: number // -1 to 1 (bearish to bullish)
  sentimentResult: {
    bullishScore: number
    bearishScore: number
    hypeLevel: number
    fearLevel: number
    overall: 'bullish' | 'bearish' | 'neutral'
  }
  currentPrice: number
  priceChange24h?: number
  volume24h?: number
  liquidity?: number
  portfolioState?: {
    holdings: number
    avgBuyPrice?: number
    pnl?: number
  }
}

export interface ReasoningContext {
  tokenSymbol: string
  tokenAddress: string
  timestamp: number
}
