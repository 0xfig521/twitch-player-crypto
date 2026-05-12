export interface ChatMessage {
  type: 'chat'
  user: string
  message: string
  timestamp: number
  sentiment?: 'bullish' | 'bearish' | 'neutral'
}

export interface ChatHistoryRequest {
  type: 'history'
}

export interface ChatJoinMessage {
  type: 'join'
  user: string
}

export interface ChatLeaveMessage {
  type: 'leave'
  user: string
}

export type ChatMessageType = ChatMessage | ChatHistoryRequest | ChatJoinMessage | ChatLeaveMessage

export interface ChatBroadcastMessage extends ChatMessage {
  id: string
}
