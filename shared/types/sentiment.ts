export interface SentimentResult {
  bullishScore: number
  bearishScore: number
  hypeLevel: number
  fearLevel: number
  overall: 'bullish' | 'bearish' | 'neutral'
}
