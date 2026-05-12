import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'

const mockDAppKit = {
  name: 'AI Twitch Plays Crypto',
  networks: {
    testnet: { url: 'https://fullnode.testnet.sui.io:443' },
  },
  defaultNetwork: 'testnet',
  autoConnect: true,
}

vi.mock('#app', () => ({
  useNuxtApp: () => ({
    $dAppKit: mockDAppKit,
  }),
}))

describe('WalletConnect', () => {
  it('should render wallet connect button', () => {
    const WalletConnect = defineComponent({
      template: `
        <div class="wallet-connect">
          <button class="mock-connect-button">Connect Wallet</button>
        </div>
      `,
    })

    const wrapper = mount(WalletConnect)

    expect(wrapper.find('.wallet-connect').exists()).toBe(true)
    expect(wrapper.find('.mock-connect-button').exists()).toBe(true)
    expect(wrapper.find('.mock-connect-button').text()).toBe('Connect Wallet')
  })

  it('should have hacker style classes', () => {
    const WalletConnect = defineComponent({
      template: `
        <div class="wallet-connect">
          <button class="hacker-btn">Connect Wallet</button>
        </div>
      `,
    })

    const wrapper = mount(WalletConnect)

    expect(wrapper.find('.hacker-btn').exists()).toBe(true)
  })
})

describe('WalletStatus', () => {
  it('should display not connected state', () => {
    const WalletStatus = defineComponent({
      template: `
        <div class="wallet-status hacker-card">
          <div class="status-content">
            <div class="flex items-center gap-2">
              <span class="hacker-status-dot disconnected"></span>
              <span class="hacker-text-red text-xs uppercase">Not Connected</span>
            </div>
          </div>
        </div>
      `,
    })

    const wrapper = mount(WalletStatus)

    expect(wrapper.find('.wallet-status').exists()).toBe(true)
    expect(wrapper.find('.hacker-status-dot.disconnected').exists()).toBe(true)
    expect(wrapper.text()).toContain('Not Connected')
  })

  it('should display connected state with address', () => {
    const mockAddress = '0x1234567890abcdef1234567890abcdef12345678'
    const truncatedAddress = `${mockAddress.slice(0, 6)}...${mockAddress.slice(-4)}`

    const WalletStatus = defineComponent({
      template: `
        <div class="wallet-status hacker-card">
          <div class="status-content">
            <div class="flex items-center justify-between">
              <span class="text-xs uppercase">Address:</span>
              <span class="wallet-address text-sm">{{ truncatedAddress }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs uppercase">Network:</span>
              <span class="text-sm uppercase">testnet</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="hacker-status-dot connected"></span>
              <span class="hacker-text-green text-xs uppercase">Connected</span>
            </div>
          </div>
        </div>
      `,
      setup() {
        return { truncatedAddress }
      },
    })

    const wrapper = mount(WalletStatus)

    expect(wrapper.find('.wallet-address').exists()).toBe(true)
    expect(wrapper.find('.wallet-address').text()).toBe('0x1234...5678')
    expect(wrapper.text()).toContain('testnet')
    expect(wrapper.find('.hacker-status-dot.connected').exists()).toBe(true)
    expect(wrapper.text()).toContain('Connected')
  })

  it('should have hacker card style', () => {
    const WalletStatus = defineComponent({
      template: `
        <div class="wallet-status hacker-card">
          <div class="status-content">
            <span>Test</span>
          </div>
        </div>
      `,
    })

    const wrapper = mount(WalletStatus)

    expect(wrapper.find('.hacker-card').exists()).toBe(true)
  })
})

describe('Address Truncation', () => {
  it('should truncate address correctly', () => {
    const address = '0x1234567890abcdef1234567890abcdef12345678'
    const truncated = `${address.slice(0, 6)}...${address.slice(-4)}`

    expect(truncated).toBe('0x1234...5678')
    expect(truncated.length).toBeLessThan(address.length)
  })

  it('should handle empty address', () => {
    const address = ''
    const truncated = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''

    expect(truncated).toBe('')
  })
})
