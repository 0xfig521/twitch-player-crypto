import type { WalletAccount } from '@mysten/wallet-standard'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected'

export interface WalletState {
  currentAccount: WalletAccount | null
  accounts: WalletAccount[]
  connectionStatus: ConnectionStatus
  address: string | null
}

export interface WalletActions {
  connect: (walletName: string) => Promise<void>
  disconnect: () => void
  switchAccount: (account: WalletAccount) => void
}
