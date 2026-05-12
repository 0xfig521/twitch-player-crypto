import { defineNuxtPlugin } from '#app'
import { createDAppKit } from '@mysten/dapp-kit-core'
import { CoreClient } from '@mysten/sui/client'
import { getJsonRpcFullnodeUrl } from '@mysten/sui/jsonRpc'

export default defineNuxtPlugin(() => {
  const dAppKit = createDAppKit({
    name: 'AI Twitch Plays Crypto',
    networks: {
      testnet: { url: getJsonRpcFullnodeUrl('testnet') },
    },
    defaultNetwork: 'testnet',
    autoConnect: true,
  })

  const suiClient = new CoreClient({ url: getJsonRpcFullnodeUrl('testnet') })

  return {
    provide: {
      dAppKit,
      suiClient,
    },
  }
})
