/**
 * TypeScript type definitions for Sui Move smart contracts
 * Package ID: 0x7c7126c298352118a81d9cf5ad95d8f1f6c8c585d1a8dd4237d4e2a0e183aee3
 * Network: testnet
 */

// ============================================
// Agent Module Types
// ============================================

/**
 * AgentState object - represents the state of an AI agent
 */
export interface AgentState {
  id: string // UID
  owner: string // address
  status: number // u8 (0=inactive, 1=active, 2=paused, etc.)
  risk_level: number // u8 (1=low, 2=medium, 3=high)
  performance: number // u64
}

/**
 * Agent status constants
 */
export const AgentStatus = {
  INACTIVE: 0,
  ACTIVE: 1,
  PAUSED: 2,
} as const

/**
 * Risk level constants
 */
export const RiskLevel = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
} as const

// ============================================
// Portfolio Module Types
// ============================================

/**
 * Asset - represents a single asset in the portfolio
 */
export interface Asset {
  symbol: string // String (token symbol like "BTC", "ETH")
  quantity: number // u64
  avg_price: number // u64 (average purchase price)
}

/**
 * Portfolio object - represents a trading portfolio
 */
export interface Portfolio {
  id: string // UID
  owner: string // address
  cash: number // u64 (available cash balance)
  assets: Asset[] // vector<Asset>
}

/**
 * PriceEntry - represents a price lookup entry
 */
export interface PriceEntry {
  symbol: string // String
  price: number // u64
}

// ============================================
// Session Module Types
// ============================================

/**
 * CommunitySession object - shared community sentiment session
 * Note: This is a shared object (no store ability)
 */
export interface CommunitySession {
  id: string // UID
  bullish_score: number // u64
  bearish_score: number // u64
  trending_token: string // String
}

// ============================================
// Module Identifiers
// ============================================

export const PACKAGE_ID = '0x7c7126c298352118a81d9cf5ad95d8f1f6c8c585d1a8dd4237d4e2a0e183aee3'

export const ModuleNames = {
  AGENT: 'agent',
  PORTFOLIO: 'portfolio',
  SESSION: 'session',
} as const

// ============================================
// Function Identifiers (for PTB construction)
// ============================================

export const AgentFunctions = {
  CREATE_AGENT: `${PACKAGE_ID}::agent::create_agent`,
  UPDATE_STATUS: `${PACKAGE_ID}::agent::update_status`,
  UPDATE_RISK_LEVEL: `${PACKAGE_ID}::agent::update_risk_level`,
  UPDATE_PERFORMANCE: `${PACKAGE_ID}::agent::update_performance`,
  TRANSFER_AGENT: `${PACKAGE_ID}::agent::transfer_agent`,
} as const

export const PortfolioFunctions = {
  CREATE_PORTFOLIO: `${PACKAGE_ID}::portfolio::create_portfolio`,
  EXECUTE_BUY: `${PACKAGE_ID}::portfolio::execute_buy`,
  EXECUTE_SELL: `${PACKAGE_ID}::portfolio::execute_sell`,
  CALCULATE_PNL: `${PACKAGE_ID}::portfolio::calculate_pnl`,
  CALCULATE_TOTAL_VALUE: `${PACKAGE_ID}::portfolio::calculate_total_value`,
  TRANSFER_PORTFOLIO: `${PACKAGE_ID}::portfolio::transfer_portfolio`,
} as const

export const SessionFunctions = {
  CREATE_SESSION: `${PACKAGE_ID}::session::create_session`,
  SHARE_SESSION: `${PACKAGE_ID}::session::share_session`,
  UPDATE_BULLISH: `${PACKAGE_ID}::session::update_bullish`,
  UPDATE_BEARISH: `${PACKAGE_ID}::session::update_bearish`,
  UPDATE_SENTIMENT: `${PACKAGE_ID}::session::update_sentiment`,
  UPDATE_TRENDING_TOKEN: `${PACKAGE_ID}::session::update_trending_token`,
  RESET_SENTIMENT: `${PACKAGE_ID}::session::reset_sentiment`,
} as const

// ============================================
// Object Type Identifiers
// ============================================

export const ObjectType = {
  AGENT_STATE: `${PACKAGE_ID}::agent::AgentState`,
  PORTFOLIO: `${PACKAGE_ID}::portfolio::Portfolio`,
  COMMUNITY_SESSION: `${PACKAGE_ID}::session::CommunitySession`,
} as const

// ============================================
// Helper Types for Transaction Building
// ============================================

/**
 * Arguments for create_agent function
 */
export interface CreateAgentArgs {
  owner: string
  status: number
  risk_level: number
  performance: number
}

/**
 * Arguments for create_portfolio function
 */
export interface CreatePortfolioArgs {
  owner: string
  initial_cash: number
}

/**
 * Arguments for execute_buy function
 */
export interface ExecuteBuyArgs {
  portfolio_id: string
  symbol: string
  quantity: number
  price: number
}

/**
 * Arguments for execute_sell function
 */
export interface ExecuteSellArgs {
  portfolio_id: string
  symbol: string
  quantity: number
  price: number
}

/**
 * Arguments for create_session function
 */
export interface CreateSessionArgs {
  initial_bullish: number
  initial_bearish: number
  trending_token: string
}

/**
 * Arguments for update_sentiment function
 */
export interface UpdateSentimentArgs {
  session_id: string
  bullish_delta: number
  bearish_delta: number
}
