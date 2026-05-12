<template>
  <div class="portfolio-card hacker-card">
    <div class="portfolio-header">
      <span class="hacker-text-green text-xs uppercase tracking-widest">Portfolio</span>
    </div>

    <div v-if="loading" class="loading-state mt-4">
      <span class="hacker-text text-hacker-text-secondary text-sm">Loading...</span>
    </div>

    <div v-else-if="error" class="error-state mt-4">
      <span class="hacker-text-red text-sm">{{ error }}</span>
    </div>

    <div v-else-if="portfolio" class="portfolio-content mt-4 space-y-4">
      <div class="total-value">
        <div class="flex items-center justify-between">
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Total Value</span>
          <span class="hacker-text-cyan text-lg font-semibold"
            >${{ formatCurrency(portfolio.totalValue) }}</span
          >
        </div>
        <div class="flex items-center justify-between mt-2">
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">PnL</span>
          <span :class="pnlClass" class="text-sm font-semibold">
            {{ pnlSign }}${{ formatCurrency(Math.abs(portfolio.pnl)) }} ({{ pnlSign
            }}{{ pnlPercentage }}%)
          </span>
        </div>
      </div>

      <div class="cash-balance">
        <div class="flex items-center justify-between">
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Cash</span>
          <span class="hacker-text text-sm">${{ formatCurrency(portfolio.cash) }}</span>
        </div>
      </div>

      <div class="holdings">
        <div class="holdings-header mb-3">
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Holdings</span>
        </div>
        <div v-if="Object.keys(portfolio.assets).length === 0" class="no-holdings">
          <span class="hacker-text text-hacker-text-muted text-xs">No holdings yet</span>
        </div>
        <div v-else class="holdings-list space-y-2">
          <div
            v-for="(holding, token) in portfolio.assets"
            :key="token"
            class="holding-item flex items-center justify-between py-2 border-b border-hacker-border-secondary last:border-0"
          >
            <div class="token-info">
              <span class="hacker-text-cyan text-sm font-semibold">{{ token }}</span>
              <span class="hacker-text text-hacker-text-muted text-xs ml-2">
                {{ formatNumber(holding.amount) }} tokens
              </span>
            </div>
            <div class="holding-value">
              <span class="hacker-text text-sm"
                >${{ formatCurrency(holding.amount * holding.avgPrice) }}</span
              >
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePortfolio } from '~/composables/usePortfolio'

const { portfolio, loading, error } = usePortfolio()

const pnlClass = computed(() => {
  if (!portfolio.value) return 'hacker-text'
  return portfolio.value.pnl >= 0 ? 'hacker-text-green' : 'hacker-text-red'
})

const pnlSign = computed(() => {
  if (!portfolio.value) return ''
  return portfolio.value.pnl >= 0 ? '+' : '-'
})

const pnlPercentage = computed(() => {
  if (!portfolio.value || portfolio.value.initialCash === 0) return '0.00'
  return ((Math.abs(portfolio.value.pnl) / portfolio.value.initialCash) * 100).toFixed(2)
})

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
.portfolio-card {
  min-width: 320px;
  border: 1px solid var(--hacker-neon-green);
  box-shadow: var(--hacker-glow-green);
}

.total-value,
.cash-balance {
  padding: 12px;
  background-color: var(--hacker-bg-tertiary);
  border: 1px solid var(--hacker-border-secondary);
}

.holdings {
  padding: 12px;
  background-color: var(--hacker-bg-tertiary);
  border: 1px solid var(--hacker-border-secondary);
}

.holding-item {
  transition: background-color 0.2s ease;
}

.holding-item:hover {
  background-color: rgba(0, 255, 0, 0.05);
}
</style>
