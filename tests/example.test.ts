import { describe, it, expect } from 'vitest'
import { createTestMessage, createTestSentiment, createTestPortfolio } from './utils'

describe('测试工具函数', () => {
  it('createTestMessage 应该返回默认消息对象', () => {
    const message = createTestMessage()
    expect(message.type).toBe('chat')
    expect(message.user).toBe('test-user')
    expect(message.message).toBe('test message')
    expect(typeof message.timestamp).toBe('number')
  })

  it('createTestMessage 应该支持自定义值', () => {
    const message = createTestMessage({
      user: 'alice',
      message: 'hello world',
    })
    expect(message.user).toBe('alice')
    expect(message.message).toBe('hello world')
  })

  it('createTestSentiment 应该返回默认情绪数据', () => {
    const sentiment = createTestSentiment()
    expect(sentiment.bullishScore).toBe(0)
    expect(sentiment.bearishScore).toBe(0)
    expect(sentiment.hypeLevel).toBe(0)
    expect(sentiment.fearLevel).toBe(0)
  })

  it('createTestSentiment 应该支持自定义值', () => {
    const sentiment = createTestSentiment({
      bullishScore: 5,
      bearishScore: -3,
    })
    expect(sentiment.bullishScore).toBe(5)
    expect(sentiment.bearishScore).toBe(-3)
  })

  it('createTestPortfolio 应该返回默认 Portfolio 数据', () => {
    const portfolio = createTestPortfolio()
    expect(portfolio.cash).toBe(1000)
    expect(portfolio.assets).toEqual([])
    expect(portfolio.totalValue).toBe(1000)
    expect(portfolio.pnl).toBe(0)
  })

  it('createTestPortfolio 应该支持自定义值', () => {
    const portfolio = createTestPortfolio({
      cash: 500,
      assets: [{ token: 'SUI', amount: 100, avgPrice: 1.5 }],
    })
    expect(portfolio.cash).toBe(500)
    expect(portfolio.assets).toHaveLength(1)
    expect(portfolio.assets[0].token).toBe('SUI')
  })
})
