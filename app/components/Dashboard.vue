<template>
  <div class="dashboard">
    <!-- Loading State -->
    <div v-if="pending" class="loading-container">
      <div class="skeleton-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="i in 3" :key="i" class="skeleton-card hacker-card animate-pulse">
          <div class="skeleton-header h-4 w-24 bg-hacker-bg-tertiary rounded mb-4"></div>
          <div class="skeleton-content space-y-3">
            <div class="h-3 w-full bg-hacker-bg-tertiary rounded"></div>
            <div class="h-3 w-3/4 bg-hacker-bg-tertiary rounded"></div>
            <div class="h-3 w-1/2 bg-hacker-bg-tertiary rounded"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-container hacker-card">
      <div class="flex items-center gap-3">
        <span class="hacker-status-dot disconnected"></span>
        <span class="hacker-text-red text-sm uppercase">Failed to load dashboard data</span>
      </div>
      <button class="hacker-btn mt-4 text-xs" @click="refresh">Retry</button>
    </div>

    <!-- Dashboard Content -->
    <div v-else class="dashboard-content">
      <!-- Top Row: AI Decision & Sentiment -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <!-- AI Decision Panel (Main Focus) -->
        <div
          v-if="data?.aiDecision"
          class="ai-decision-panel hacker-card lg:col-span-2 border-l-4 border-l-hacker-neon-green"
        >
          <div class="panel-header flex items-center justify-between mb-4">
            <span class="hacker-text-green text-sm font-bold uppercase tracking-widest"
              >AI Strategic Decision</span
            >
            <span
              class="decision-badge px-4 py-1 text-xs uppercase font-bold rounded"
              :class="decisionClass"
            >
              {{ data.aiDecision.action }}
            </span>
          </div>

          <div class="decision-content">
            <div class="decision-reason hacker-text text-lg mb-4">
              {{ data.aiDecision.reason }}
            </div>

            <div class="decision-meta flex items-center gap-6 text-sm">
              <div class="flex items-center gap-2">
                <span class="hacker-text text-hacker-text-muted uppercase">Confidence:</span>
                <span class="hacker-text-cyan font-bold">{{ confidencePercent }}</span>
              </div>
              <div v-if="data.aiDecision.targetToken" class="flex items-center gap-2">
                <span class="hacker-text text-hacker-text-muted uppercase">Token:</span>
                <span class="hacker-text-yellow font-bold uppercase">{{
                  data.aiDecision.targetToken
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <SentimentMeter
          :sentiment="data?.sentiment ?? { bullish: 0, bearish: 0, neutral: 0 }"
          :community-session="data?.communitySession"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <CommunityStats
          :total-messages="totalMessages"
          :active-users="activeUsers"
          :trending-token="trendingToken"
          :portfolio-value="data?.portfolio?.totalValue ?? null"
          :pnl="data?.portfolio?.pnl ?? null"
        />

        <!-- Recent Trades -->
        <div v-if="data?.recentTrades?.length" class="recent-trades-panel hacker-card">
          <div class="panel-header mb-4">
            <span class="hacker-text-green text-xs uppercase tracking-widest">Recent Trades</span>
          </div>

          <div class="trades-list space-y-3">
            <div
              v-for="trade in data.recentTrades"
              :key="trade.id"
              class="trade-row flex items-center justify-between p-3 rounded transition-all hover:bg-hacker-bg-tertiary"
            >
              <div class="flex items-center gap-3">
                <span
                  class="trade-type-badge px-2 py-1 text-xs uppercase font-bold rounded"
                  :class="trade.type === 'BUY' ? 'trade-buy' : 'trade-sell'"
                >
                  {{ trade.type }}
                </span>
                <span class="hacker-text text-sm uppercase">{{ trade.token }}</span>
              </div>

              <div class="flex items-center gap-4">
                <span class="hacker-text text-hacker-text-secondary text-xs">
                  {{ formatAmount(trade.amount) }} @ {{ formatCurrency(trade.price, 4) }}
                </span>
                <span class="hacker-text-cyan text-sm font-bold">
                  {{ formatCurrency(trade.totalValue) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Live Indicator -->
    <div class="live-indicator">
      <span class="hacker-status-dot connected"></span>
      <span class="hacker-text-green text-xs uppercase ml-2">Live</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useFormat } from '~/composables/useFormat'
import type { DashboardData } from '#shared/types/dashboard'

const UPDATE_INTERVAL = 1000 // 1 second

const { data, pending, error, refresh } = await useFetch<DashboardData>('/api/dashboard', {
  server: false,
  lazy: true,
})

let refreshInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  refreshInterval = setInterval(() => {
    refresh()
  }, UPDATE_INTERVAL)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})

// Computed stats
const totalMessages = computed(() => {
  const sentiment = data.value?.sentiment
  if (!sentiment) return 0
  return sentiment.bullish + sentiment.bearish + sentiment.neutral
})

const activeUsers = computed(() => {
  // Estimate based on message volume
  const messages = totalMessages.value
  return Math.max(1, Math.floor(messages / 10))
})

const trendingToken = computed(() => {
  const trades = data.value?.recentTrades
  if (!trades?.length) return 'N/A'

  // Find most traded token
  const tokenCounts = new Map<string, number>()
  trades.forEach((trade) => {
    tokenCounts.set(trade.token, (tokenCounts.get(trade.token) ?? 0) + 1)
  })

  let maxCount = 0
  let trendingToken = 'N/A'
  tokenCounts.forEach((count, token) => {
    if (count > maxCount) {
      maxCount = count
      trendingToken = token
    }
  })

  return trendingToken
})

const { formatAmount, formatCurrency, formatPercent } = useFormat()

const confidencePercent = computed(() => {
  return formatPercent(data.value?.aiDecision?.confidence ?? 0)
})

const decisionClass = computed(() => {
  const action = data.value?.aiDecision?.action
  if (action === 'BUY') return 'decision-buy'
  if (action === 'SELL') return 'decision-sell'
  return 'decision-hold'
})
</script>

<style scoped>
.dashboard {
  position: relative;
  width: 100%;
}

.loading-container {
  min-height: 300px;
}

.skeleton-card {
  min-height: 200px;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.ai-decision-panel {
  position: relative;
}

.decision-badge {
  transition: all 0.3s ease;
}

.decision-buy {
  background-color: rgba(0, 255, 0, 0.2);
  color: var(--hacker-neon-green);
  border: 1px solid var(--hacker-neon-green);
}

.decision-sell {
  background-color: rgba(255, 0, 0, 0.2);
  color: var(--hacker-neon-red);
  border: 1px solid var(--hacker-neon-red);
}

.decision-hold {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--hacker-text-secondary);
  border: 1px solid var(--hacker-border-secondary);
}

.trade-row {
  border-left: 2px solid transparent;
  transition: all 0.2s ease;
  animation: fadeIn 0.3s ease;
}

.trade-row:hover {
  background-color: var(--hacker-bg-tertiary);
  border-left-color: var(--hacker-neon-green);
  transform: translateX(4px);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.decision-badge {
  transition: all 0.3s ease;
}

.trade-buy {
  background-color: rgba(0, 255, 0, 0.1);
  color: var(--hacker-neon-green);
}

.trade-sell {
  background-color: rgba(255, 0, 0, 0.1);
  color: var(--hacker-neon-red);
}

.live-indicator {
  position: fixed;
  bottom: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  padding: 8px 16px;
  background-color: var(--hacker-bg-secondary);
  border: 1px solid var(--hacker-neon-green);
  border-radius: 4px;
  z-index: 100;
}

.live-indicator .hacker-status-dot {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
