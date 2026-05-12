import type { ChatMessage, ChatMessageType, ChatBroadcastMessage } from '#shared/types/chat'

const MAX_HISTORY = 100
const messageHistory: ChatBroadcastMessage[] = []

export default defineWebSocketHandler({
  open(peer) {
    peer.send(
      JSON.stringify({
        type: 'history',
        messages: messageHistory,
      }),
    )
  },

  message(peer, message) {
    try {
      const data: ChatMessageType = JSON.parse(message.text())

      if (!validateMessage(data)) {
        peer.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }))
        return
      }

      if (data.type === 'chat') {
        handleChatMessage(peer, data)
      } else if (data.type === 'history') {
        handleHistoryRequest(peer)
      } else if (data.type === 'join') {
        handleJoin(peer, data)
      } else if (data.type === 'leave') {
        handleLeave(peer, data)
      }
    } catch (error) {
      peer.send(JSON.stringify({ type: 'error', message: 'Invalid JSON' }))
    }
  },

  close(peer) {},
})

function validateMessage(data: unknown): data is ChatMessageType {
  if (typeof data !== 'object' || data === null) return false

  const msg = data as Record<string, unknown>

  if (msg.type === 'chat') {
    return (
      typeof msg.user === 'string' &&
      typeof msg.message === 'string' &&
      typeof msg.timestamp === 'number'
    )
  }

  if (msg.type === 'history') {
    return true
  }

  if (msg.type === 'join' || msg.type === 'leave') {
    return typeof msg.user === 'string'
  }

  return false
}

function handleChatMessage(peer: WebSocketPeer, data: ChatMessage) {
  const broadcastMsg: ChatBroadcastMessage = {
    ...data,
    id: generateId(),
  }

  messageHistory.push(broadcastMsg)
  if (messageHistory.length > MAX_HISTORY) {
    messageHistory.shift()
  }

  peer.publish('chat', JSON.stringify(broadcastMsg))
  peer.send(JSON.stringify({ type: 'ack', id: broadcastMsg.id }))
}

function handleHistoryRequest(peer: WebSocketPeer) {
  peer.send(
    JSON.stringify({
      type: 'history',
      messages: messageHistory,
    }),
  )
}

function handleJoin(peer: WebSocketPeer, data: { type: 'join'; user: string }) {
  peer.subscribe('chat')

  peer.publish(
    'chat',
    JSON.stringify({
      type: 'system',
      message: `${data.user} joined the chat`,
      timestamp: Date.now(),
    }),
  )

  peer.send(JSON.stringify({ type: 'joined', user: data.user }))
}

function handleLeave(peer: WebSocketPeer, data: { type: 'leave'; user: string }) {
  peer.publish(
    'chat',
    JSON.stringify({
      type: 'system',
      message: `${data.user} left the chat`,
      timestamp: Date.now(),
    }),
  )

  peer.send(JSON.stringify({ type: 'left', user: data.user }))
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
