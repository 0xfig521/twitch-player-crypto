<template>
  <div class="sentiment-meter hacker-card">
    <div class="meter-header">
      <span class="hacker-text-green text-xs uppercase tracking-widest">Market Sentiment</span>
    </div>

    <div class="meter-content mt-4">
      <!-- Visual Meter Bar -->
      <div class="meter-bar-container">
        <div class="meter-bar">
          <div
            class="meter-fill"
            :style="{
              background: gradientStyle,
              width: '100%',
            }"
          >
            <div class="meter-indicator" :style="{ left: indicatorPosition + '%' }" />
          </div>
        </div>

        <!-- Labels -->
        <div class="meter-labels flex justify-between mt-2">
          <span class="hacker-text-red text-xs uppercase">Bearish</span>
          <span class="hacker-text text-hacker-text-muted text-xs uppercase">Neutral</span>
          <span class="hacker-text-green text-xs uppercase">Bullish</span>
        </div>
      </div>

      <!-- Numeric Display -->
      <div class="stats-grid mt-6 grid grid-cols-3 gap-4">
        <div class="stat-item text-center">
          <div class="stat-value hacker-text-green text-2xl font-bold">{{ bullishPercent }}%</div>
          <div class="stat-label hacker-text text-hacker-text-secondary text-xs uppercase mt-1">
            Bullish
          </div>
        </div>

        <div class="stat-item text-center">
          <div class="stat-value hacker-text text-hacker-text-muted text-2xl font-bold">
            {{ neutralPercent }}%
          </div>
          <div class="stat-label hacker-text text-hacker-text-secondary text-xs uppercase mt-1">
            Neutral
          </div>
        </div>

        <div class="stat-item text-center">
          <div class="stat-value hacker-text-red text-2xl font-bold">{{ bearishPercent }}%</div>
          <div class="stat-label hacker-text text-hacker-text-secondary text-xs uppercase mt-1">
            Bearish
          </div>
        </div>
      </div>

      <!-- Community Session Scores -->
      <div
        v-if="showCommunityScores"
        class="community-scores mt-6 pt-4 border-t border-hacker-border-secondary"
      >
        <div class="text-xs uppercase tracking-widest hacker-text text-hacker-text-muted mb-3">
          Community Session
        </div>
        <div class="flex justify-between">
          <div class="flex items-center gap-2">
            <span class="hacker-text-green text-lg font-bold">{{ communityBullish }}</span>
            <span class="hacker-text text-hacker-text-secondary text-xs">bullish votes</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="hacker-text-red text-lg font-bold">{{ communityBearish }}</span>
            <span class="hacker-text text-hacker-text-secondary text-xs">bearish votes</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SentimentSummary, CommunitySessionData } from '#shared/types/dashboard'

const props = defineProps<{
  sentiment: SentimentSummary
  communitySession?: CommunitySessionData
}>()

const total = computed(() => {
  const { bullish, bearish, neutral } = props.sentiment
  return Math.max(1, bullish + bearish + neutral)
})

const bullishPercent = computed(() => {
  return Math.round((props.sentiment.bullish / total.value) * 100)
})

const bearishPercent = computed(() => {
  return Math.round((props.sentiment.bearish / total.value) * 100)
})

const neutralPercent = computed(() => {
  return Math.round((props.sentiment.neutral / total.value) * 100)
})

const indicatorPosition = computed(() => {
  // Position indicator based on bullish vs bearish ratio
  // 0% = fully bearish, 50% = neutral, 100% = fully bullish
  const bullishRatio = props.sentiment.bullish / total.value
  const bearishRatio = props.sentiment.bearish / total.value
  return Math.round((bullishRatio - bearishRatio + 1) * 50)
})

const gradientStyle = computed(() => {
  return 'linear-gradient(to right, var(--hacker-neon-red), var(--hacker-text-muted), var(--hacker-neon-green))'
})

const showCommunityScores = computed(() => {
  return (
    props.communitySession &&
    (props.communitySession.bullish_score > 0 || props.communitySession.bearish_score > 0)
  )
})

const communityBullish = computed(() => props.communitySession?.bullish_score ?? 0)
const communityBearish = computed(() => props.communitySession?.bearish_score ?? 0)
</script>

<style scoped>
.sentiment-meter {
  min-width: 320px;
}

.meter-bar-container {
  width: 100%;
}

.meter-bar {
  height: 12px;
  background-color: var(--hacker-bg-tertiary);
  border: 1px solid var(--hacker-border-secondary);
  border-radius: 6px;
  overflow: hidden;
  position: relative;
}

.meter-fill {
  height: 100%;
  border-radius: 6px;
  position: relative;
  transition: all 0.5s ease;
}

.meter-indicator {
  position: absolute;
  top: -4px;
  width: 4px;
  height: 20px;
  background-color: var(--hacker-text-primary);
  border-radius: 2px;
  transform: translateX(-50%);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
  transition: left 0.5s ease;
}

.stat-value {
  font-feature-settings:
    'tnum' on,
    'lnum' on;
  transition: all 0.3s ease;
}

.stat-item:hover .stat-value {
  transform: scale(1.05);
}
</style>
