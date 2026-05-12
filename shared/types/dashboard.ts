import type { AIReasoningDecision } from './reasoning'
import type { Trade, PaperPortfolio } from './trading'

/**
 * Sentiment summary for dashboard
 */
export interface SentimentSummary {
  bullish: number
  bearish: number
  neutral: number
}

/**
 * Community session data from on-chain
 */
export interface CommunitySessionData {
  bullish_score: number
  bearish_score: number
}

/**
 * Dashboard data - aggregated view for frontend
 */
export interface DashboardData {
  sentiment: SentimentSummary
  aiDecision: AIReasoningDecision | null
  portfolio: PaperPortfolio
  recentTrades: Trade[]
  communitySession: CommunitySessionData
}
