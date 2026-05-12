import { google } from '@ai-sdk/google'
import { generateObject } from 'ai'
import { z } from 'zod'
import type { AIReasoningDecision, ReasoningInput, ReasoningContext } from '#shared/types/reasoning'

const SENTIMENT_CHANGE_THRESHOLD = 0.2

const decisionSchema = z.object({
  action: z.enum(['BUY', 'SELL', 'HOLD']),
  reason: z.string(),
  confidence: z.number().min(0).max(1),
  targetToken: z.string().optional(),
  amount: z.number().optional(),
})

export async function analyzeAndDecide(
  input: ReasoningInput,
  context: ReasoningContext,
): Promise<AIReasoningDecision> {
  const model = google('gemini-2.0-flash')

  const prompt = buildPrompt(input, context)

  const { object } = await generateObject({
    model,
    schema: decisionSchema,
    prompt,
  })

  return object
}

function buildPrompt(input: ReasoningInput, context: ReasoningContext): string {
  const {
    sentimentScore,
    sentimentResult,
    currentPrice,
    priceChange24h,
    volume24h,
    liquidity,
    portfolioState,
  } = input

  return `You are a crypto trading AI analyzing market data for ${context.tokenSymbol}.

SENTIMENT ANALYSIS:
- Overall sentiment: ${sentimentResult.overall}
- Bullish score: ${sentimentResult.bullishScore}
- Bearish score: ${sentimentResult.bearishScore}
- Hype level: ${sentimentResult.hypeLevel}
- Fear level: ${sentimentResult.fearLevel}
- Normalized sentiment score: ${sentimentScore.toFixed(2)}

PRICE DATA:
- Current price: $${currentPrice.toFixed(6)}
- 24h change: ${priceChange24h ? `${priceChange24h.toFixed(2)}%` : 'N/A'}
- 24h volume: ${volume24h ? `$${volume24h.toLocaleString()}` : 'N/A'}
- Liquidity: ${liquidity ? `$${liquidity.toLocaleString()}` : 'N/A'}

PORTFOLIO STATE:
${
  portfolioState
    ? `- Holdings: ${portfolioState.holdings} tokens
- Average buy price: ${portfolioState.avgBuyPrice ? `$${portfolioState.avgBuyPrice.toFixed(6)}` : 'N/A'}
- Current PnL: ${portfolioState.pnl ? `${portfolioState.pnl.toFixed(2)}%` : 'N/A'}`
    : 'No current holdings'
}

Based on this data, make a trading decision. Consider:
1. Sentiment momentum (hype vs fear)
2. Price action and volume
3. Risk management (don't FOMO into pumps, don't panic sell dips)
4. Portfolio exposure

Respond with your decision including action (BUY/SELL/HOLD), a clear reason, and confidence level (0-1).`
}

export function shouldTriggerAnalysis(previousScore: number, currentScore: number): boolean {
  return Math.abs(currentScore - previousScore) >= SENTIMENT_CHANGE_THRESHOLD
}

export function normalizeSentimentScore(sentimentResult: {
  bullishScore: number
  bearishScore: number
  hypeLevel: number
  fearLevel: number
  overall: 'bullish' | 'bearish' | 'neutral'
}): number {
  const total = sentimentResult.bullishScore + sentimentResult.bearishScore + 1
  const rawScore = (sentimentResult.bullishScore - sentimentResult.bearishScore) / total

  return Math.max(-1, Math.min(1, rawScore))
}
