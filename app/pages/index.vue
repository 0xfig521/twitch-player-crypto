<script setup lang="ts">
useHead({
  title: 'AI Twitch Plays Crypto',
  meta: [
    {
      name: 'description',
      content: 'Community-driven crypto trading powered by AI and Twitch chat',
    },
  ],
})
</script>

<template>
  <div class="main-page hacker-scanline-container">
    <!-- Terminal Header -->
    <header class="terminal-header">
      <div class="header-content">
        <div class="header-left flex items-center gap-4">
          <WalletConnect />
          <div class="title-block">
            <h1 class="main-title">
              <span class="hacker-text-green">AI</span>
              <span class="hacker-text"> Twitch Plays </span>
              <span class="hacker-text-cyan">Crypto</span>
              <span class="cursor hacker-blink">_</span>
            </h1>
          </div>
        </div>
        <div class="header-right">
          <ClientOnly>
            <WalletStatus />
          </ClientOnly>
        </div>
      </div>
    </header>

    <!-- Main Content Grid -->
    <main class="main-content">
      <div class="content-grid">
        <!-- Left Column: Chat -->
        <div class="chat-column">
          <ChatPanel username="trader" />
        </div>

        <!-- Center Column: Dashboard -->
        <div class="dashboard-column">
          <Dashboard />
        </div>

        <!-- Right Column: AI + Portfolio + Trade History -->
        <div class="right-column">
          <div class="right-column-content space-y-4">
            <ClientOnly>
              <AIPanel />
            </ClientOnly>
            <ClientOnly>
              <PortfolioCard />
            </ClientOnly>
            <ClientOnly>
              <TradeHistory />
            </ClientOnly>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer Status Bar -->
    <footer class="status-bar">
      <div class="status-content flex items-center justify-between">
        <div class="status-left flex items-center gap-4">
          <span class="hacker-text text-hacker-text-muted text-xs"> v1.0.0 </span>
          <span class="separator text-hacker-text-muted">|</span>
          <span class="hacker-text text-hacker-text-muted text-xs"> Sui Testnet </span>
        </div>
        <div class="status-right flex items-center gap-4">
          <span class="hacker-text text-hacker-text-muted text-xs"> Community-Driven Trading </span>
          <span class="separator text-hacker-text-muted">|</span>
          <div class="flex items-center gap-2">
            <span class="hacker-status-dot connected"></span>
            <span class="hacker-text-green text-xs uppercase">System Online</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.main-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--hacker-bg);
}

/* Header */
.terminal-header {
  background-color: var(--hacker-bg-secondary);
  border-bottom: 1px solid var(--hacker-neon-green);
  padding: 16px 24px;
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.1);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1920px;
  margin: 0 auto;
}

.header-left {
  flex: 1;
}

.title-block {
  flex: 1;
}

.main-title {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 2px;
  margin: 0;
}

.cursor {
  color: var(--hacker-neon-green);
  font-weight: 400;
}

.header-right {
  flex-shrink: 0;
}

/* Main Content */
.main-content {
  flex: 1;
  padding: 24px;
  overflow: hidden;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr;
  gap: 24px;
  max-width: 1920px;
  margin: 0 auto;
  height: calc(100vh - 160px);
}

.chat-column {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.dashboard-column {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  min-height: 0;
}

.right-column {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.right-column-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
}

/* Footer Status Bar */
.status-bar {
  background-color: var(--hacker-bg-secondary);
  border-top: 1px solid var(--hacker-border-secondary);
  padding: 12px 24px;
}

.status-content {
  max-width: 1920px;
  margin: 0 auto;
}

.separator {
  opacity: 0.3;
}

/* Scrollbar for columns */
.dashboard-column::-webkit-scrollbar,
.right-column-content::-webkit-scrollbar {
  width: 8px;
}

.dashboard-column::-webkit-scrollbar-track,
.right-column-content::-webkit-scrollbar-track {
  background: var(--hacker-bg-secondary);
}

.dashboard-column::-webkit-scrollbar-thumb,
.right-column-content::-webkit-scrollbar-thumb {
  background: var(--hacker-neon-green);
  border-radius: 4px;
}

.dashboard-column::-webkit-scrollbar-thumb:hover,
.right-column-content::-webkit-scrollbar-thumb:hover {
  background: var(--hacker-neon-cyan);
}
</style>
