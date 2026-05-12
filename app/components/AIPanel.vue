<template>
  <div class="ai-panel hacker-card">
    <div class="panel-header flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <span class="hacker-status-dot" :class="statusDotClass"></span>
        <span class="text-xs uppercase tracking-widest" :class="statusTextClass">
          {{ statusLabel }}
        </span>
      </div>
      <button
        v-if="hasDecision"
        class="clear-btn text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] hover:text-[var(--hacker-neon-red)] transition-colors"
        @click="clearDecision"
      >
        Clear
      </button>
    </div>

    <div class="panel-body">
      <div v-if="isLoading" class="thinking-block">
        <div class="thinking-animation flex items-center gap-3">
          <div class="thinking-dots flex gap-1">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
          <span class="hacker-text-cyan text-sm uppercase tracking-wider"> Processing... </span>
        </div>

        <div v-if="reasoning" class="reasoning-stream mt-4">
          <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] block mb-2">
            Live Reasoning
          </span>
          <pre
            class="stream-text hacker-text text-xs leading-relaxed whitespace-pre-wrap overflow-auto max-h-48 hacker-scrollbar"
            >{{ reasoning }}</pre
          >
        </div>
      </div>

      <div v-else-if="hasDecision" class="decision-block">
        <AIDecisionCard :decision="decision" />

        <div v-if="reasoning" class="reasoning-block mt-4">
          <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] block mb-2">
            Full Reasoning Process
          </span>
          <pre
            class="reasoning-text hacker-text text-xs leading-relaxed whitespace-pre-wrap overflow-auto max-h-64 hacker-scrollbar"
            >{{ reasoning }}</pre
          >
        </div>
      </div>

      <div v-else-if="error" class="error-block">
        <div class="flex items-center gap-2">
          <span class="hacker-status-dot disconnected"></span>
          <span class="hacker-text-red text-sm">Error: {{ error }}</span>
        </div>
      </div>

      <div v-else class="empty-block">
        <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)]">
          No AI decision available
        </span>
      </div>

      <div v-if="history.length > 0" class="history-section mt-6">
        <button
          class="history-toggle flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] hover:text-[var(--hacker-neon-cyan)] transition-colors w-full"
          @click="showHistory = !showHistory"
        >
          <span class="history-icon transition-transform" :class="{ 'rotate-90': showHistory }"
            >▶</span
          >
          <span>History ({{ history.length }})</span>
        </button>

        <div
          v-if="showHistory"
          class="history-list mt-3 space-y-2 overflow-auto max-h-32 hacker-scrollbar"
        >
          <div
            v-for="(item, index) in history"
            :key="index"
            class="history-item p-2 bg-[var(--hacker-bg-tertiary)] border border-[var(--hacker-border-secondary)] rounded"
          >
            <div class="flex items-center justify-between">
              <span class="text-xs uppercase font-bold" :class="getActionColorClass(item.action)">
                {{ item.action }}
              </span>
              <span class="text-xs text-[var(--hacker-text-muted)]">
                {{ Math.round(item.confidence * 100) }}%
              </span>
            </div>
            <p class="text-xs text-[var(--hacker-text-secondary)] mt-1 truncate">
              {{ item.reason }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAIReasoning } from '~/composables/useAIReasoning'
import AIDecisionCard from './AIDecisionCard.vue'

const { decision, reasoning, isLoading, error, history, hasDecision, clearDecision } =
  useAIReasoning()

const showHistory = ref(false)

const statusDotClass = computed(() => {
  if (isLoading) return 'connected'
  if (error) return 'disconnected'
  if (hasDecision) return 'connected'
  return ''
})

const statusTextClass = computed(() => {
  if (isLoading) return 'hacker-text-cyan'
  if (error) return 'hacker-text-red'
  if (hasDecision) return 'hacker-text-green'
  return 'text-[var(--hacker-text-muted)]'
})

const statusLabel = computed(() => {
  if (isLoading) return 'Thinking'
  if (error) return 'Error'
  if (hasDecision) return 'Ready'
  return 'Idle'
})

function getActionColorClass(action: string) {
  switch (action) {
    case 'BUY':
      return 'hacker-text-green'
    case 'SELL':
      return 'hacker-text-red'
    case 'HOLD':
      return 'hacker-text-cyan'
    default:
      return 'hacker-text'
  }
}
</script>

<style scoped>
.ai-panel {
  min-width: 320px;
  max-width: 400px;
}

.thinking-dots .dot {
  width: 6px;
  height: 6px;
  background-color: var(--hacker-neon-cyan);
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.thinking-dots .dot:nth-child(1) {
  animation-delay: -0.32s;
}

.thinking-dots .dot:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes bounce {
  0%,
  80%,
  100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.history-icon {
  font-size: 10px;
}

.clear-btn {
  cursor: pointer;
}

.history-toggle {
  cursor: pointer;
}

.history-item {
  transition: border-color 0.2s ease;
}

.history-item:hover {
  border-color: var(--hacker-neon-cyan);
}
</style>
