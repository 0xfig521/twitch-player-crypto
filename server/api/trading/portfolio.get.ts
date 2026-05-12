import { getPortfolio, getTradeHistory } from './paper'
import type { PaperPortfolio, Trade } from '#shared/types/trading'

export default defineEventHandler(() => {
  const portfolio = getPortfolio()
  const trades = getTradeHistory()

  // Convert Map to Record for JSON serialization
  const assetsRecord: Record<string, { amount: number; avgPrice: number }> = {}
  portfolio.assets.forEach((holding, token) => {
    assetsRecord[token] = holding
  })

  return {
    portfolio: {
      ...portfolio,
      assets: assetsRecord,
    },
    trades: trades.slice(-10).reverse(), // Last 10 trades, newest first
  }
})
