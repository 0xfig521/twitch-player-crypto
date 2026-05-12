import type { DashboardData } from '#shared/types/dashboard'
import type { AIReasoningDecision } from '#shared/types/reasoning'
import type { SentimentSummary } from '#shared/types/dashboard'
import { getPortfolio, getTradeHistory } from '../trading/paper'

const connectedClients = new Set<any>()

let latestSentiment: SentimentSummary = { bullish: 0, bearish: 0, neutral: 0 }
let latestAIDecision: AIReasoningDecision | null = null
let communitySessionData = { bullish_score: 0, bearish_score: 0 }

export function broadcastSentimentUpdate(summary: SentimentSummary) {
  latestSentiment = summary
  broadcast({ type: 'sentiment', data: summary })
}

export function broadcastAIDecision(decision: AIReasoningDecision) {
  latestAIDecision = decision
  broadcast({ type: 'aiDecision', data: decision })
}

export function broadcastTradeUpdate() {
  broadcast({ type: 'portfolio', data: getPortfolio() })
}

export function broadcastCommunitySession(data: { bullish_score: number; bearish_score: number }) {
  communitySessionData = data
  broadcast({ type: 'communitySession', data })
}

function broadcast(message: any) {
  const data = JSON.stringify(message)
  for (const client of connectedClients) {
    client.send(data)
  }
}

export default defineWebSocketHandler({
  open(peer) {
    connectedClients.add(peer)

    const initialData: DashboardData = {
      sentiment: latestSentiment,
      aiDecision: latestAIDecision,
      portfolio: {
        ...getPortfolio(),
        assets: Object.fromEntries(getPortfolio().assets) as any,
      },
      recentTrades: getTradeHistory().slice(-10),
      communitySession: communitySessionData,
    }

    peer.send(JSON.stringify({ type: 'init', data: initialData }))
  },

  close(peer) {
    connectedClients.delete(peer)
  },

  error(peer) {
    connectedClients.delete(peer)
  },
})
