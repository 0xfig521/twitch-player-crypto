/**
 * 测试工具函数
 * 用于 Vitest 测试环境的辅助函数
 */

/**
 * 创建 mock WebSocket 连接
 */
export function mockWebSocket(): {
  send: (data: string) => void
  close: () => void
  onmessage: ((event: { data: string }) => void) | null
  onopen: (() => void) | null
  onclose: (() => void) | null
  onerror: ((error: Error) => void) | null
} {
  return {
    send: () => {},
    close: () => {},
    onmessage: null,
    onopen: null,
    onclose: null,
    onerror: null,
  }
}

/**
 * 等待指定毫秒
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * 创建测试用的消息对象
 */
export function createTestMessage(
  overrides: Partial<{
    type: string
    user: string
    message: string
    timestamp: number
  }> = {},
) {
  return {
    type: 'chat',
    user: 'test-user',
    message: 'test message',
    timestamp: Date.now(),
    ...overrides,
  }
}

/**
 * 创建测试用的情绪数据
 */
export function createTestSentiment(
  overrides: Partial<{
    bullishScore: number
    bearishScore: number
    hypeLevel: number
    fearLevel: number
  }> = {},
) {
  return {
    bullishScore: 0,
    bearishScore: 0,
    hypeLevel: 0,
    fearLevel: 0,
    ...overrides,
  }
}

/**
 * 创建测试用的 Portfolio 数据
 */
export function createTestPortfolio(
  overrides: Partial<{
    assets: Array<{ token: string; amount: number; avgPrice: number }>
    cash: number
    totalValue: number
    pnl: number
  }> = {},
) {
  return {
    assets: [],
    cash: 1000,
    totalValue: 1000,
    pnl: 0,
    ...overrides,
  }
}
