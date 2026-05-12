<script setup lang="ts">
import { computed } from 'vue'
import type { ChatBroadcastMessage } from '#shared/types/chat'

interface SystemMessage {
  type: 'system'
  message: string
  timestamp: number
}

type DisplayMessage = ChatBroadcastMessage | SystemMessage

const props = defineProps<{
  message: DisplayMessage
}>()

const isSystemMessage = computed(() => props.message.type === 'system')

const sentimentColor = computed(() => {
  if (isSystemMessage.value) return 'gray'

  const msg = props.message as ChatBroadcastMessage
  if (msg.sentiment === 'bullish') return 'green'
  if (msg.sentiment === 'bearish') return 'red'
  return 'gray'
})

const formattedTime = computed(() => {
  const date = new Date(props.message.timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
})
</script>

<template>
  <div class="chat-message" :class="{ 'system-message': isSystemMessage }">
    <template v-if="isSystemMessage">
      <span class="system-text hacker-text text-hacker-text-muted text-xs">
        {{ message.message }}
      </span>
      <span class="timestamp hacker-text text-hacker-text-muted text-xs ml-2">
        [{{ formattedTime }}]
      </span>
    </template>

    <template v-else>
      <div class="message-header flex items-center gap-2">
        <span class="username hacker-text-cyan text-sm font-semibold">
          {{ (message as ChatBroadcastMessage).user }}
        </span>
        <span class="sentiment-badge text-xs px-1 py-0.5 rounded" :class="sentimentColor">
          {{ (message as ChatBroadcastMessage).sentiment || 'neutral' }}
        </span>
        <span class="timestamp hacker-text text-hacker-text-muted text-xs">
          [{{ formattedTime }}]
        </span>
      </div>
      <div class="message-body hacker-text text-sm mt-1 pl-1">
        {{ (message as ChatBroadcastMessage).message }}
      </div>
    </template>
  </div>
</template>

<style scoped>
.chat-message {
  padding: 8px 12px;
  border-left: 2px solid transparent;
  transition: border-color 0.2s ease;
}

.chat-message:not(.system-message) {
  border-left-color: var(--hacker-border-secondary);
}

.chat-message:not(.system-message):hover {
  border-left-color: var(--hacker-neon-green);
}

.system-message {
  text-align: center;
  padding: 4px 12px;
}

.sentiment-badge.green {
  background-color: rgba(0, 255, 0, 0.2);
  color: var(--hacker-neon-green);
  border: 1px solid var(--hacker-neon-green);
}

.sentiment-badge.red {
  background-color: rgba(255, 0, 0, 0.2);
  color: var(--hacker-neon-red);
  border: 1px solid var(--hacker-neon-red);
}

.sentiment-badge.gray {
  background-color: rgba(102, 102, 102, 0.2);
  color: var(--hacker-text-muted);
  border: 1px solid var(--hacker-text-muted);
}
</style>
