<template>
  <div class="community-stats hacker-card">
    <div class="stats-header">
      <span class="hacker-text-green text-xs uppercase tracking-widest">Community Stats</span>
    </div>

    <div class="stats-content mt-4 space-y-4">
      <!-- Total Messages -->
      <div class="stat-row flex items-center justify-between">
        <div class="stat-label flex items-center gap-2">
          <svg
            class="w-4 h-4 text-hacker-neon-cyan"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Messages</span>
        </div>
        <span class="stat-value hacker-text-cyan text-lg font-bold">{{ formattedMessages }}</span>
      </div>

      <!-- Active Users -->
      <div class="stat-row flex items-center justify-between">
        <div class="stat-label flex items-center gap-2">
          <svg
            class="w-4 h-4 text-hacker-neon-green"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Active Users</span>
        </div>
        <span class="stat-value hacker-text-green text-lg font-bold">{{ activeUsers }}</span>
      </div>

      <!-- Trending Token -->
      <div class="stat-row flex items-center justify-between">
        <div class="stat-label flex items-center gap-2">
          <svg
            class="w-4 h-4 text-hacker-neon-yellow"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Trending</span>
        </div>
        <span class="stat-value hacker-text text-hacker-neon-yellow text-lg font-bold uppercase">{{
          trendingToken
        }}</span>
      </div>

      <!-- Portfolio Value -->
      <div
        v-if="portfolioValue !== null"
        class="stat-row flex items-center justify-between pt-3 border-t border-hacker-border-secondary"
      >
        <div class="stat-label flex items-center gap-2">
          <svg
            class="w-4 h-4 text-hacker-neon-purple"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Portfolio</span>
        </div>
        <span class="stat-value text-lg font-bold" :class="pnlClass">
          ${{ formattedPortfolioValue }}
        </span>
      </div>

      <!-- PnL -->
      <div v-if="pnl !== null" class="stat-row flex items-center justify-between">
        <div class="stat-label flex items-center gap-2">
          <svg
            class="w-4 h-4"
            :class="pnl >= 0 ? 'text-hacker-neon-green' : 'text-hacker-neon-red'"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              :d="pnl >= 0 ? 'M5 10l7-7m0 0l7 7m-7-7v18' : 'M19 14l-7 7m0 0l-7-7m7 7V3'"
            />
          </svg>
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">P&L</span>
        </div>
        <span class="stat-value text-lg font-bold" :class="pnlClass">
          {{ pnl >= 0 ? '+' : '' }}${{ formattedPnL }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  totalMessages: number
  activeUsers: number
  trendingToken: string
  portfolioValue?: number | null
  pnl?: number | null
}>()

const formattedMessages = computed(() => {
  const num = props.totalMessages
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
})

const formattedPortfolioValue = computed(() => {
  if (props.portfolioValue === null || props.portfolioValue === undefined) return '0'
  return props.portfolioValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
})

const formattedPnL = computed(() => {
  if (props.pnl === null || props.pnl === undefined) return '0'
  return Math.abs(props.pnl).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
})

const pnlClass = computed(() => {
  if (props.pnl === null || props.pnl === undefined) return 'hacker-text text-hacker-text-muted'
  return props.pnl >= 0 ? 'hacker-text-green' : 'hacker-text-red'
})
</script>

<style scoped>
.community-stats {
  min-width: 280px;
}

.stat-row {
  padding: 8px 0;
  border-bottom: 1px solid transparent;
  transition: all 0.3s ease;
}

.stat-row:last-child {
  border-bottom: none;
}

.stat-row:hover {
  background-color: rgba(0, 255, 0, 0.05);
  padding-left: 8px;
  padding-right: 8px;
  margin-left: -8px;
  margin-right: -8px;
}

.stat-value {
  font-feature-settings:
    'tnum' on,
    'lnum' on;
  transition: all 0.3s ease;
}

.stat-row:hover .stat-value {
  text-shadow: 0 0 10px currentColor;
}
</style>
