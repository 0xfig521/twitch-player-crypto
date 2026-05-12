<script setup lang="ts">
const modelValue = defineModel<string>()

const props = withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    type?: 'text' | 'password' | 'number'
  }>(),
  {
    placeholder: '',
    disabled: false,
    type: 'text',
  },
)
</script>

<template>
  <input
    v-model="modelValue"
    :type="props.type"
    :placeholder="props.placeholder"
    :disabled="props.disabled"
    :class="[
      'w-full bg-hacker-bg-tertiary border border-hacker-border-secondary',
      'text-hacker-text-primary font-mono px-3 py-2',
      'outline-none transition-all duration-300',
      'focus:border-hacker-neon-green focus:shadow-[0_0_5px_rgba(0,255,0,0.3)]',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      'placeholder:text-hacker-text-muted',
    ]"
  />
</template>
