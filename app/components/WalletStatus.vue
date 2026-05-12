<template>
  <ClientOnly>
    <div class="wallet-status hacker-card">
      <div class="status-header">
        <span class="hacker-text-green text-xs uppercase tracking-widest">Wallet Status</span>
      </div>

      <div v-if="currentAccount" class="status-content mt-4 space-y-3">
        <div class="flex items-center justify-between">
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Address:</span>
          <span class="wallet-address hacker-text text-sm">{{ truncatedAddress }}</span>
        </div>

        <div class="flex items-center justify-between">
          <span class="hacker-text text-hacker-text-secondary text-xs uppercase">Network:</span>
          <span class="hacker-text-cyan text-sm uppercase">{{ network }}</span>
        </div>

        <div class="flex items-center gap-2 mt-4">
          <span class="hacker-status-dot connected"></span>
          <span class="hacker-text-green text-xs uppercase">Connected</span>
        </div>
      </div>

      <div v-else class="status-content mt-4">
        <div class="flex items-center gap-2">
          <span class="hacker-status-dot disconnected"></span>
          <span class="hacker-text-red text-xs uppercase">Not Connected</span>
        </div>
      </div>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'

const currentAccount = ref<{ address: string } | null>(null)

onMounted(() => {
  try {
    const { $dAppKit } = useNuxtApp()
    const store = $dAppKit.stores.$currentAccount
    currentAccount.value = store.get()
    store.subscribe((val: any) => {
      currentAccount.value = val
    })
  } catch (e) {
    console.warn('Wallet not available:', e)
  }
})

const truncatedAddress = computed(() => {
  if (!currentAccount.value?.address) return ''
  const addr = currentAccount.value.address
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
})

const network = computed(() => {
  return 'testnet'
})
</script>

<style scoped>
.wallet-status {
  min-width: 280px;
}

.wallet-address {
  font-feature-settings:
    'tnum' on,
    'lnum' on;
}
</style>
