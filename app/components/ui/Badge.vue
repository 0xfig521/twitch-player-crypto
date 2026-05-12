<script setup lang="ts">
type Sentiment = 'bullish' | 'bearish' | 'neutral'

const props = withDefaults(
  defineProps<{
    sentiment: Sentiment
    label?: string
  }>(),
  {
    label: '',
  },
)

const sentimentConfig = {
  bullish: {
    color: 'text-hacker-neon-green',
    bg: 'bg-hacker-neon-green/10',
    border: 'border-hacker-neon-green',
    glow: 'shadow-[0_0_5px_rgba(0,255,0,0.3)]',
    icon: '↑',
  },
  bearish: {
    color: 'text-hacker-neon-red',
    bg: 'bg-hacker-neon-red/10',
    border: 'border-hacker-neon-red',
    glow: 'shadow-[0_0_5px_rgba(255,0,0,0.3)]',
    icon: '↓',
  },
  neutral: {
    color: 'text-hacker-neon-cyan',
    bg: 'bg-hacker-neon-cyan/10',
    border: 'border-hacker-neon-cyan',
    glow: 'shadow-[0_0_5px_rgba(0,255,255,0.3)]',
    icon: '→',
  },
}

const config = computed(() => sentimentConfig[props.sentiment])
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 px-2 py-1 border font-mono text-xs uppercase tracking-wider',
      config.color,
      config.bg,
      config.border,
      config.glow,
    ]"
  >
    <span>{{ config.icon }}</span>
    <span v-if="props.label">{{ props.label }}</span>
    <slot v-else />
  </span>
</template>
