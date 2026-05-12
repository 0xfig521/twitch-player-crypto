<template>
  <ClientOnly>
    <div class="wallet-connect">
      <mysten-dapp-kit-connect-button :instance="dAppKit" />
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
const { $dAppKit: dAppKit } = useNuxtApp()
</script>

<style scoped>
.wallet-connect {
  display: inline-block;
}

.wallet-connect mysten-dapp-kit-connect-button {
  --connect-button-background: transparent;
  --connect-button-border-color: #00ff00;
  --connect-button-text-color: #00ff00;
  --connect-button-hover-background: #00ff00;
  --connect-button-hover-text-color: #0a0a0a;
  --connect-button-font-family: 'JetBrains Mono', monospace;
  --connect-button-border-radius: 0;
  --connect-button-padding: 12px 24px;
  --connect-button-letter-spacing: 2px;
}
</style>
