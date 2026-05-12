<template>
  <div class="ai-decision-card hacker-card">
    <div class="card-header flex items-center justify-between mb-4">
      <span class="text-xs uppercase tracking-widest" :class="actionColorClass"> AI Decision </span>
      <span
        class="action-badge px-3 py-1 text-xs uppercase tracking-wider font-bold"
        :class="actionBadgeClass"
      >
        {{ decision.action }}
      </span>
    </div>

    <div class="card-body space-y-4">
      <div class="reason-block">
        <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] block mb-2">
          Reasoning
        </span>
        <p class="hacker-text text-sm leading-relaxed">
          {{ decision.reason }}
        </p>
      </div>

      <div class="confidence-block">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)]">
            Confidence
          </span>
          <span class="text-sm font-bold" :class="actionColorClass">
            {{ confidencePercent }}%
          </span>
        </div>
        <div class="confidence-bar-bg h-2 rounded-sm overflow-hidden">
          <div
            class="confidence-bar-fill h-full transition-all duration-500 ease-out"
            :class="actionBgClass"
            :style="{ width: `${confidencePercent}%` }"
          ></div>
        </div>
      </div>

      <div v-if="decision.targetToken" class="token-block">
        <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] block mb-1">
          Target Token
        </span>
        <span class="hacker-text-cyan text-sm">{{ decision.targetToken }}</span>
      </div>

      <div v-if="decision.amount" class="amount-block">
        <span class="text-xs uppercase tracking-wider text-[var(--hacker-text-muted)] block mb-1">
          Suggested Amount
        </span>
        <span class="hacker-text text-sm">{{ decision.amount.toFixed(4) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { AIReasoningDecision } from '#shared/types/reasoning'

const props = defineProps<{
  decision: AIReasoningDecision
}>()

const confidencePercent = computed(() => Math.round(props.decision.confidence * 100))

const actionColorClass = computed(() => {
  switch (props.decision.action) {
    case 'BUY':
      return 'hacker-text-green'
    case 'SELL':
      return 'hacker-text-red'
    case 'HOLD':
      return 'hacker-text-cyan'
    default:
      return 'hacker-text'
  }
})

const actionBadgeClass = computed(() => {
  switch (props.decision.action) {
    case 'BUY':
      return 'bg-[var(--hacker-neon-green)] text-[var(--hacker-bg-primary)]'
    case 'SELL':
      return 'bg-[var(--hacker-neon-red)] text-[var(--hacker-bg-primary)]'
    case 'HOLD':
      return 'bg-[var(--hacker-neon-cyan)] text-[var(--hacker-bg-primary)]'
    default:
      return 'bg-[var(--hacker-bg-tertiary)] text-[var(--hacker-text-primary)]'
  }
})

const actionBgClass = computed(() => {
  switch (props.decision.action) {
    case 'BUY':
      return 'bg-[var(--hacker-neon-green)]'
    case 'SELL':
      return 'bg-[var(--hacker-neon-red)]'
    case 'HOLD':
      return 'bg-[var(--hacker-neon-cyan)]'
    default:
      return 'bg-[var(--hacker-text-muted)]'
  }
})
</script>

<style scoped>
.ai-decision-card {
  min-width: 300px;
  border: 1px solid var(--hacker-border-secondary);
  transition: border-color 0.3s ease;
}

.ai-decision-card:hover {
  border-color: var(--hacker-neon-green);
}

.confidence-bar-bg {
  background-color: var(--hacker-bg-tertiary);
}

.action-badge {
  animation: pulse-glow 2s infinite;
}

@keyframes pulse-glow {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}
</style>
