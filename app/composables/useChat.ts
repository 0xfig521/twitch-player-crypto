import { ref, computed, onUnmounted } from 'vue'
import type {
  ChatMessage,
  ChatBroadcastMessage,
  ChatJoinMessage,
  ChatLeaveMessage,
} from '#shared/types/chat'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

interface SystemMessage {
  type: 'system'
  message: string
  timestamp: number
}

type DisplayMessage = ChatBroadcastMessage | SystemMessage

export function useChat(wsUrl?: string) {
  const messages = ref<DisplayMessage[]>([])
  const connectionStatus = ref<ConnectionStatus>('disconnected')
  const currentUser = ref<string>('')

  // Use current host for WebSocket URL
  const defaultWsUrl =
    typeof window !== 'undefined'
      ? `ws://${window.location.host}/api/ws/chat`
      : 'ws://localhost:3100/api/ws/chat'

  const finalWsUrl = wsUrl || defaultWsUrl

  let ws: WebSocket | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  function connect(username: string) {
    if (ws?.readyState === WebSocket.OPEN) return

    currentUser.value = username
    connectionStatus.value = 'connecting'

    ws = new WebSocket(finalWsUrl)

    ws.onopen = () => {
      connectionStatus.value = 'connected'

      // Join the chat
      const joinMsg: ChatJoinMessage = {
        type: 'join',
        user: username,
      }
      ws?.send(JSON.stringify(joinMsg))
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        handleMessage(data)
      } catch (e) {
        console.error('Failed to parse message:', e)
      }
    }

    ws.onclose = () => {
      connectionStatus.value = 'disconnected'
      scheduleReconnect()
    }

    ws.onerror = () => {
      connectionStatus.value = 'disconnected'
    }
  }

  function handleMessage(data: unknown) {
    if (typeof data !== 'object' || data === null) return

    const msg = data as Record<string, unknown>

    if (msg.type === 'history' && Array.isArray(msg.messages)) {
      messages.value = msg.messages as ChatBroadcastMessage[]
    } else if (msg.type === 'chat') {
      messages.value.push(msg as ChatBroadcastMessage)
    } else if (msg.type === 'system') {
      messages.value.push(msg as SystemMessage)
    }
  }

  function scheduleReconnect() {
    if (reconnectTimer) clearTimeout(reconnectTimer)

    reconnectTimer = setTimeout(() => {
      if (currentUser.value) {
        connect(currentUser.value)
      }
    }, 3000)
  }

  function disconnect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }

    if (ws?.readyState === WebSocket.OPEN && currentUser.value) {
      const leaveMsg: ChatLeaveMessage = {
        type: 'leave',
        user: currentUser.value,
      }
      ws.send(JSON.stringify(leaveMsg))
    }

    ws?.close()
    ws = null
    connectionStatus.value = 'disconnected'
    currentUser.value = ''
  }

  function sendMessage(text: string) {
    if (!ws || ws.readyState !== WebSocket.OPEN || !currentUser.value) return false
    if (!text.trim()) return false

    const chatMsg: ChatMessage = {
      type: 'chat',
      user: currentUser.value,
      message: text.trim(),
      timestamp: Date.now(),
    }

    ws.send(JSON.stringify(chatMsg))
    return true
  }

  const isConnected = computed(() => connectionStatus.value === 'connected')

  onUnmounted(() => {
    disconnect()
  })

  return {
    messages,
    connectionStatus,
    currentUser,
    isConnected,
    connect,
    disconnect,
    sendMessage,
  }
}
