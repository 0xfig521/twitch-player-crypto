<template>
  <div class="trade-history hacker-card">
    <div class="history-header">
      <span class="hacker-text-green text-xs uppercase tracking-widest">Trade History</span>
    </div>

    <div v-if="loading" class="loading-state mt-4">
      <span class="hacker-text text-hacker-text-secondary text-sm">Loading...</span>
    </div>

    <div v-else-if="error" class="error-state mt-4">
      <span class="hacker-text-red text-sm">{{ error }}</span>
    </div>

    <div v-else class="history-content mt-4">
      <div v-if="trades.length === 0" class="no-trades">
        <span class="hacker-text text-hacker-text-muted text-xs">No trades yet</span>
      </div>
      <div v-else class="trades-list hacker-scrollbar">
        <div
          v-for="trade in trades"
          :key="trade.id"
          class="trade-item py-3 border-b border-hacker-border-secondary last:border-0"
        >
          <div class="trade-header flex items-center justify-between mb-2">
            <span :class="tradeTypeClass(trade.type)" class="text-sm font-semibold uppercase">
              {{ trade.type }}
            </span>
            <span class="hacker-text text-hacker-text-muted text-xs">
              {{ formatTime(trade.timestamp) }}
            </span>
          </div>
          <div class="trade-details space-y-1">
            <div class="flex items-center justify-between">
              <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Token</span>
              <span class="hacker-text-cyan text-sm">{{ trade.token }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Amount</span>
              <span class="hacker-text text-sm">{{ formatNumber(trade.amount) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Price</span>
              <span class="hacker-text text-sm">${{ formatCurrency(trade.price) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Total</span>
              <span class="hacker-text text-sm">${{ formatCurrency(trade.totalValue) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Status</span>
              <span :class="statusClass(trade.status)" class="text-xs uppercase">
                {{ trade.status }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePortfolio } from '~/composables/usePortfolio'
import type { Trade } from '#shared/types/trading'

const { trades, loading, error } = usePortfolio()

function tradeTypeClass(type: Trade['type']): string {
  return type === 'BUY' ? 'hacker-text-green' : 'hacker-text-red'
}

function statusClass(status: Trade['status']): string {
  switch (status) {
    case 'completed':
      return 'hacker-text-green'
    case 'pending':
      return 'hacker-text-yellow'
    case 'failed':
      return 'hacker-text-red'
    default:
      return 'hacker-text'
  }
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function formatCurrency(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatNumber(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })
}
</script>

<style scoped>
.trade-history {
  min-width: 320px;
  border: 1px solid var(--hacker-neon-cyan);
  box-shadow: var(--hacker-glow-cyan);
}

.trades-list {
  max-height: 400px;
  overflow-y: auto;
}

.trade-item {
  transition: background-color 0.2s ease;
}

.trade-item:hover {
  background-color: rgba(0, 255, 255, 0.05);
}

.hacker-text-yellow {
  color: var(--hacker-neon-yellow);
  text-shadow: 0 0 5px var(--hacker-neon-yellow);
}
</style>
