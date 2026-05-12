/**
 * SSR-safe dAppKit access.
 *
 * The actual createDAppKit() call lives in plugins/dapp-kit.client.ts
 * (client-only plugin) to avoid "document is not defined" on SSR.
 *
 * Use `useNuxtApp().$dAppKit` in components, or this helper for
 * client-only contexts (e.g. inside onMounted).
 */

import type { DAppKit } from '@mysten/dapp-kit-core'
import type { CoreClient } from '@mysten/sui/client'

declare module '#app' {
  interface NuxtApp {
    $dAppKit: DAppKit
    $suiClient: CoreClient
  }
}

/** Get the dAppKit instance. Only call this on the client (inside onMounted, etc.). */
export function useDAppKit() {
  return useNuxtApp().$dAppKit
}

/** Get the Sui CoreClient instance. Only call this on the client. */
export function useSuiClient() {
  return useNuxtApp().$suiClient
}

// Re-export stores via plugin for convenience
// (these are only available after plugin initializes on client)
export function useWalletStores() {
  const { $dAppKit } = useNuxtApp()
  return {
    currentAccount: $dAppKit.stores.$currentAccount,
    connectionStatus: $dAppKit.stores.$connectionStatus,
    accounts: $dAppKit.stores.$accounts,
    activeWallet: $dAppKit.stores.$activeWallet,
  }
}
