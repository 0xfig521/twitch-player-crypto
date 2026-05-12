/**
 * Trading types for paper trading engine
 */

/**
 * Trade record - represents a single trade execution
 */
export interface Trade {
  id: string
  type: 'BUY' | 'SELL'
  token: string // token address or symbol
  amount: number // quantity of tokens
  price: number // price per token in USD
  timestamp: number // Unix timestamp
  status: 'pending' | 'completed' | 'failed'
  totalValue: number // total trade value in USD
}

/**
 * Asset holding - represents a single asset in the portfolio
 */
export interface AssetHolding {
  amount: number // quantity of tokens held
  avgPrice: number // average purchase price in USD
}

/**
 * Paper portfolio - represents the trading portfolio state
 */
export interface PaperPortfolio {
  cash: number // available cash balance in USD
  assets: Map<string, AssetHolding> // token holdings
  totalValue: number // total portfolio value in USD
  pnl: number // profit and loss in USD
  initialCash: number // initial cash for PnL calculation
}

/**
 * AI Decision - input for trade execution
 */
export interface AIDecision {
  action: 'BUY' | 'SELL' | 'HOLD'
  token: string
  amount?: number // optional: if not provided, calculate based on portfolio
  confidence: number // 0-1 confidence score
  reason: string // AI reasoning for the decision
}

/**
 * Trade execution result
 */
export interface TradeResult {
  success: boolean
  trade?: Trade
  portfolio?: PaperPortfolio
  error?: string
}

/**
 * Portfolio snapshot for history tracking
 */
export interface PortfolioSnapshot {
  timestamp: number
  cash: number
  assets: Record<string, { amount: number; avgPrice: number; value: number }>
  totalValue: number
  pnl: number
}
