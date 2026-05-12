<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useChat } from '~/composables/useChat'
import ChatMessage from './ChatMessage.vue'
import ChatInput from './ChatInput.vue'

const props = defineProps<{
  username: string
  wsUrl?: string
}>()

const { messages, connectionStatus, isConnected, connect, disconnect, sendMessage } = useChat(
  props.wsUrl,
)

const messagesContainer = ref<HTMLElement | null>(null)
const showJoinForm = ref(!props.username)
const joinUsername = ref(props.username || '')

function handleJoin() {
  if (!joinUsername.value.trim()) return
  connect(joinUsername.value.trim())
  showJoinForm.value = false
}

function handleSend(message: string) {
  sendMessage(message)
}

watch(
  messages,
  async () => {
    await nextTick()
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  },
  { deep: true },
)

if (props.username) {
  connect(props.username)
}
</script>

<template>
  <ClientOnly>
    <div class="chat-panel hacker-card">
      <div class="chat-header flex items-center justify-between mb-4">
        <span class="hacker-text-green text-xs uppercase tracking-widest"> Live Chat </span>
        <div class="connection-status hacker-status">
          <span
            class="hacker-status-dot"
            :class="isConnected ? 'connected' : 'disconnected'"
          ></span>
          <span
            class="text-xs uppercase"
            :class="isConnected ? 'hacker-text-green' : 'hacker-text-red'"
          >
            {{ connectionStatus }}
          </span>
        </div>
      </div>

      <div v-if="showJoinForm" class="join-form p-4">
        <div class="flex items-center gap-2 mb-4">
          <span class="hacker-text-green text-sm">&gt;</span>
          <input
            v-model="joinUsername"
            type="text"
            placeholder="Enter username..."
            class="join-input flex-1 hacker-input"
            @keydown.enter="handleJoin"
          />
        </div>
        <button class="hacker-btn w-full" :disabled="!joinUsername.trim()" @click="handleJoin">
          Join Chat
        </button>
      </div>

      <template v-else>
        <div ref="messagesContainer" class="messages-container hacker-scrollbar">
          <div v-if="messages.length === 0" class="empty-state text-center py-8">
            <span class="hacker-text text-hacker-text-muted text-sm">
              No messages yet. Start the conversation!
            </span>
          </div>
          <ChatMessage
            v-for="(msg, index) in messages"
            :key="msg.type === 'system' ? `sys-${index}` : (msg as any).id"
            :message="msg"
          />
        </div>

        <ChatInput :disabled="!isConnected" @send="handleSend" />
      </template>
    </div>
  </ClientOnly>
</template>

<style scoped>
.chat-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 400px;
  max-height: 600px;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.join-input {
  font-size: 14px;
}

.empty-state {
  opacity: 0.6;
}
</style>
