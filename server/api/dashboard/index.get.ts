import type { DashboardData, SentimentSummary } from '#shared/types/dashboard'
import type { AIReasoningDecision } from '#shared/types/reasoning'
import { getPortfolio, getTradeHistory } from '../trading/paper'

let latestSentiment: SentimentSummary = { bullish: 0, bearish: 0, neutral: 0 }
let latestAIDecision: AIReasoningDecision | null = null
let communitySessionData = { bullish_score: 0, bearish_score: 0 }

let lastCacheTime = 0
let cachedData: DashboardData | null = null
const CACHE_TTL = 1000

export function updateSentimentSummary(summary: Partial<SentimentSummary>) {
  latestSentiment = { ...latestSentiment, ...summary }
}

export function updateAIDecision(decision: AIReasoningDecision) {
  latestAIDecision = decision
}

export function updateCommunitySession(data: { bullish_score: number; bearish_score: number }) {
  communitySessionData = data
}

export default defineEventHandler(async (): Promise<DashboardData> => {
  const now = Date.now()

  if (cachedData && now - lastCacheTime < CACHE_TTL) {
    return cachedData
  }

  const portfolio = getPortfolio()
  const allTrades = getTradeHistory()
  const recentTrades = allTrades.slice(-10)

  cachedData = {
    sentiment: latestSentiment,
    aiDecision: latestAIDecision,
    portfolio: {
      ...portfolio,
      assets: Object.fromEntries(portfolio.assets) as any,
    },
    recentTrades,
    communitySession: communitySessionData,
  }

  lastCacheTime = now

  return cachedData
})
