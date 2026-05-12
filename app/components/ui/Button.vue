<script setup lang="ts">
type ButtonVariant = 'primary' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    disabled: false,
  },
)

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}

const variantClasses = {
  primary:
    'border-hacker-neon-green text-hacker-neon-green hover:bg-hacker-neon-green hover:text-hacker-bg-primary hover:shadow-[0_0_10px_#00ff00,0_0_20px_#00ff00]',
  danger:
    'border-hacker-neon-red text-hacker-neon-red hover:bg-hacker-neon-red hover:text-hacker-bg-primary hover:shadow-[0_0_10px_#ff0000,0_0_20px_#ff0000]',
  ghost:
    'border-hacker-border-secondary text-hacker-text-secondary hover:border-hacker-neon-cyan hover:text-hacker-neon-cyan hover:shadow-[0_0_10px_#00ffff]',
}
</script>

<template>
  <button
    :class="[
      'font-mono uppercase tracking-widest border-2 transition-all duration-300',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none',
      sizeClasses[props.size],
      variantClasses[props.variant],
    ]"
    :disabled="props.disabled"
  >
    <slot />
  </button>
</template>
