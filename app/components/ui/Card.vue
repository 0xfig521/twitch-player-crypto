<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title?: string
    scanline?: boolean
    borderColor?: 'green' | 'cyan' | 'red'
  }>(),
  {
    title: '',
    scanline: false,
    borderColor: 'green',
  },
)

const borderColors = {
  green: 'border-hacker-neon-green shadow-[inset_0_0_5px_rgba(0,255,0,0.2)]',
  cyan: 'border-hacker-neon-cyan shadow-[inset_0_0_5px_rgba(0,255,255,0.2)]',
  red: 'border-hacker-neon-red shadow-[inset_0_0_5px_rgba(255,0,0,0.2)]',
}
</script>

<template>
  <div
    :class="[
      'relative bg-hacker-bg-secondary border font-mono overflow-hidden',
      borderColors[props.borderColor],
      props.scanline ? 'hacker-scanline-container' : '',
    ]"
  >
    <div
      v-if="props.title"
      class="px-4 py-2 border-b border-hacker-border-secondary text-hacker-text-secondary text-xs uppercase tracking-widest"
    >
      {{ props.title }}
    </div>
    <div class="p-4">
      <slot />
    </div>
  </div>
</template>
