<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  disabled?: boolean
  placeholder?: string
}>()

const emit = defineEmits<{
  send: [message: string]
}>()

const inputText = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

function handleSend() {
  if (props.disabled || !inputText.value.trim()) return

  emit('send', inputText.value.trim())
  inputText.value = ''
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    handleSend()
  }
}
</script>

<template>
  <div class="chat-input-container">
    <div class="input-wrapper flex items-center gap-2">
      <span class="prompt hacker-text-green text-sm">&gt;</span>
      <input
        ref="inputRef"
        v-model="inputText"
        type="text"
        :disabled="disabled"
        :placeholder="placeholder || 'Type a message...'"
        class="chat-input flex-1"
        @keydown="handleKeydown"
      />
      <button
        class="send-btn hacker-btn text-xs py-2 px-4"
        :disabled="disabled || !inputText.trim()"
        @click="handleSend"
      >
        SEND
      </button>
    </div>
  </div>
</template>

<style scoped>
.chat-input-container {
  padding: 12px;
  background-color: var(--hacker-bg-secondary);
  border-top: 1px solid var(--hacker-border-secondary);
}

.chat-input {
  background-color: transparent;
  border: none;
  color: var(--hacker-text-primary);
  font-family: 'JetBrains Mono', monospace;
  font-size: 14px;
  outline: none;
  caret-color: var(--hacker-neon-green);
}

.chat-input::placeholder {
  color: var(--hacker-text-muted);
}

.chat-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.prompt {
  animation: blink 1s step-end infinite;
}

.send-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
  box-shadow: none;
}

.send-btn:disabled:hover {
  background-color: transparent;
  color: var(--hacker-neon-green);
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
