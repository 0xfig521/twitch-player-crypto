import type {
  Trade,
  PaperPortfolio,
  AIDecision,
  TradeResult,
  AssetHolding,
} from '#shared/types/trading'
import { getPriceWithFallback } from '../data/price'

const INITIAL_CASH = 10000

let portfolio: PaperPortfolio = {
  cash: INITIAL_CASH,
  assets: new Map<string, AssetHolding>(),
  totalValue: INITIAL_CASH,
  pnl: 0,
  initialCash: INITIAL_CASH,
}

const tradeHistory: Trade[] = []

function generateTradeId(): string {
  return `trade_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

export function executeTrade(decision: AIDecision): Trade {
  const trade: Trade = {
    id: generateTradeId(),
    type: decision.action as 'BUY' | 'SELL',
    token: decision.token,
    amount: decision.amount || 0,
    price: 0,
    timestamp: Date.now(),
    status: 'pending',
    totalValue: 0,
  }

  if (decision.action === 'HOLD') {
    trade.status = 'failed'
    tradeHistory.push(trade)
    return trade
  }

  tradeHistory.push(trade)
  return trade
}

export async function executeTradeAsync(decision: AIDecision): Promise<TradeResult> {
  if (decision.action === 'HOLD') {
    return {
      success: false,
      error: 'HOLD action - no trade executed',
    }
  }

  try {
    const priceData = await getPriceWithFallback(decision.token)
    const currentPrice = parseFloat(priceData.priceUsd)

    if (isNaN(currentPrice) || currentPrice <= 0) {
      return {
        success: false,
        error: 'Invalid price data',
      }
    }

    let tradeAmount = decision.amount

    if (!tradeAmount) {
      if (decision.action === 'BUY') {
        tradeAmount = (portfolio.cash * 0.1) / currentPrice
      } else if (decision.action === 'SELL') {
        const holding = portfolio.assets.get(decision.token)
        tradeAmount = holding ? holding.amount * 0.1 : 0
      }
    }

    if (!tradeAmount || tradeAmount <= 0) {
      return {
        success: false,
        error: 'Insufficient amount for trade',
      }
    }

    const totalValue = tradeAmount * currentPrice

    if (decision.action === 'BUY') {
      if (totalValue > portfolio.cash) {
        return {
          success: false,
          error: 'Insufficient cash balance',
        }
      }

      portfolio.cash -= totalValue

      const existingHolding = portfolio.assets.get(decision.token)
      if (existingHolding) {
        const newAmount = existingHolding.amount + tradeAmount
        const newAvgPrice =
          (existingHolding.avgPrice * existingHolding.amount + currentPrice * tradeAmount) /
          newAmount
        portfolio.assets.set(decision.token, {
          amount: newAmount,
          avgPrice: newAvgPrice,
        })
      } else {
        portfolio.assets.set(decision.token, {
          amount: tradeAmount,
          avgPrice: currentPrice,
        })
      }
    } else {
      const holding = portfolio.assets.get(decision.token)
      if (!holding || holding.amount < tradeAmount) {
        return {
          success: false,
          error: 'Insufficient token balance',
        }
      }

      portfolio.cash += totalValue

      const newAmount = holding.amount - tradeAmount
      if (newAmount <= 0) {
        portfolio.assets.delete(decision.token)
      } else {
        portfolio.assets.set(decision.token, {
          amount: newAmount,
          avgPrice: holding.avgPrice,
        })
      }
    }

    const trade: Trade = {
      id: generateTradeId(),
      type: decision.action as 'BUY' | 'SELL',
      token: decision.token,
      amount: tradeAmount,
      price: currentPrice,
      timestamp: Date.now(),
      status: 'completed',
      totalValue,
    }

    tradeHistory.push(trade)

    await updatePortfolioValue()

    return {
      success: true,
      trade,
      portfolio: getPortfolio(),
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export function updatePortfolio(trade: Trade): PaperPortfolio {
  if (trade.status !== 'completed') {
    return portfolio
  }

  if (trade.type === 'BUY') {
    portfolio.cash -= trade.totalValue

    const existingHolding = portfolio.assets.get(trade.token)
    if (existingHolding) {
      const newAmount = existingHolding.amount + trade.amount
      const newAvgPrice =
        (existingHolding.avgPrice * existingHolding.amount + trade.price * trade.amount) / newAmount
      portfolio.assets.set(trade.token, {
        amount: newAmount,
        avgPrice: newAvgPrice,
      })
    } else {
      portfolio.assets.set(trade.token, {
        amount: trade.amount,
        avgPrice: trade.price,
      })
    }
  } else if (trade.type === 'SELL') {
    portfolio.cash += trade.totalValue

    const holding = portfolio.assets.get(trade.token)
    if (holding) {
      const newAmount = holding.amount - trade.amount
      if (newAmount <= 0) {
        portfolio.assets.delete(trade.token)
      } else {
        portfolio.assets.set(trade.token, {
          amount: newAmount,
          avgPrice: holding.avgPrice,
        })
      }
    }
  }

  return portfolio
}

export async function calculatePnL(): Promise<number> {
  await updatePortfolioValue()
  return portfolio.pnl
}

async function updatePortfolioValue(): Promise<void> {
  let assetsValue = 0

  for (const [token, holding] of portfolio.assets) {
    try {
      const priceData = await getPriceWithFallback(token)
      const currentPrice = parseFloat(priceData.priceUsd)
      if (!isNaN(currentPrice)) {
        assetsValue += holding.amount * currentPrice
      }
    } catch {
      assetsValue += holding.amount * holding.avgPrice
    }
  }

  portfolio.totalValue = portfolio.cash + assetsValue
  portfolio.pnl = portfolio.totalValue - portfolio.initialCash
}

export function getPortfolio(): PaperPortfolio {
  return {
    ...portfolio,
    assets: new Map(portfolio.assets),
  }
}

export function getTradeHistory(): Trade[] {
  return [...tradeHistory]
}

export function resetPortfolio(initialCash: number = INITIAL_CASH): void {
  portfolio = {
    cash: initialCash,
    assets: new Map<string, AssetHolding>(),
    totalValue: initialCash,
    pnl: 0,
    initialCash,
  }
  tradeHistory.length = 0
}
