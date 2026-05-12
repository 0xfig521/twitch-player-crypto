import { ref, onUnmounted } from 'vue'
import type { PaperPortfolio, Trade } from '#shared/types/trading'

interface PortfolioResponse {
  portfolio: Omit<PaperPortfolio, 'assets'> & {
    assets: Record<string, { amount: number; avgPrice: number }>
  }
  trades: Trade[]
}

export function usePortfolio(refreshInterval: number = 2000) {
  const portfolio = ref<PortfolioResponse['portfolio'] | null>(null)
  const trades = ref<Trade[]>([])
  const loading = ref(true)
  const error = ref<string | null>(null)

  let refreshTimer: NodeJS.Timeout | null = null

  async function fetchPortfolio() {
    try {
      const response = await $fetch<PortfolioResponse>('/api/trading/portfolio')
      portfolio.value = response.portfolio
      trades.value = response.trades
      error.value = null
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch portfolio'
    } finally {
      loading.value = false
    }
  }

  function startAutoRefresh() {
    fetchPortfolio()
    refreshTimer = setInterval(fetchPortfolio, refreshInterval)
  }

  function stopAutoRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  onUnmounted(() => {
    stopAutoRefresh()
  })

  startAutoRefresh()

  return {
    portfolio,
    trades,
    loading,
    error,
    refresh: fetchPortfolio,
    startAutoRefresh,
    stopAutoRefresh,
  }
}
