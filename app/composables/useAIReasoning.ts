import { ref, computed } from 'vue'
import type { AIReasoningDecision, ReasoningInput, ReasoningContext } from '#shared/types/reasoning'

export interface AIReasoningState {
  decision: AIReasoningDecision | null
  reasoning: string
  isLoading: boolean
  error: string | null
  history: AIReasoningDecision[]
}

const MAX_HISTORY = 5

export function useAIReasoning() {
  const decision = ref<AIReasoningDecision | null>(null)
  const reasoning = ref('')
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const history = ref<AIReasoningDecision[]>([])

  const hasDecision = computed(() => decision.value !== null)
  const confidencePercent = computed(() =>
    decision.value ? Math.round(decision.value.confidence * 100) : 0,
  )

  async function fetchReasoning(input: ReasoningInput, context: ReasoningContext): Promise<void> {
    isLoading.value = true
    error.value = null
    reasoning.value = ''
    decision.value = null

    try {
      const prompt = buildPrompt(input, context)

      const response = await fetch('/api/ai/reason', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('No response body')
      }

      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        reasoning.value = fullText
      }

      // Parse the final decision from the response
      const parsedDecision = parseDecision(fullText)
      if (parsedDecision) {
        decision.value = parsedDecision

        // Add to history
        history.value.unshift(parsedDecision)
        if (history.value.length > MAX_HISTORY) {
          history.value.pop()
        }
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Unknown error occurred'
    } finally {
      isLoading.value = false
    }
  }

  function clearDecision(): void {
    decision.value = null
    reasoning.value = ''
    error.value = null
  }

  return {
    decision,
    reasoning,
    isLoading,
    error,
    history,
    hasDecision,
    confidencePercent,
    fetchReasoning,
    clearDecision,
  }
}

function buildPrompt(input: ReasoningInput, context: ReasoningContext): string {
  return `You are an AI trading assistant analyzing market data for ${context.tokenSymbol}.

Current Market Data:
- Current Price: $${input.currentPrice.toFixed(6)}
- 24h Change: ${input.priceChange24h?.toFixed(2) ?? 'N/A'}%
- 24h Volume: $${input.volume24h?.toLocaleString() ?? 'N/A'}
- Liquidity: $${input.liquidity?.toLocaleString() ?? 'N/A'}

Sentiment Analysis:
- Overall: ${input.sentimentResult.overall.toUpperCase()}
- Bullish Score: ${(input.sentimentResult.bullishScore * 100).toFixed(1)}%
- Bearish Score: ${(input.sentimentResult.bearishScore * 100).toFixed(1)}%
- Hype Level: ${(input.sentimentResult.hypeLevel * 100).toFixed(1)}%
- Fear Level: ${(input.sentimentResult.fearLevel * 100).toFixed(1)}%

${
  input.portfolioState
    ? `Portfolio State:
- Holdings: ${input.portfolioState.holdings} ${context.tokenSymbol}
- Avg Buy Price: $${input.portfolioState.avgBuyPrice?.toFixed(6) ?? 'N/A'}
- PnL: ${input.portfolioState.pnl?.toFixed(2) ?? 'N/A'}%
`
    : ''
}

Based on this analysis, provide your trading decision in EXACTLY this JSON format at the end of your response:
{
  "action": "BUY" | "SELL" | "HOLD",
  "reason": "Your detailed reasoning here",
  "confidence": 0.0-1.0
}

First explain your reasoning process, then provide the JSON decision.`
}

function parseDecision(text: string): AIReasoningDecision | null {
  try {
    // Try to find JSON in the response
    const jsonMatch = text.match(/\{[\s\S]*?"action"[\s\S]*?"reason"[\s\S]*?"confidence"[\s\S]*?\}/)
    if (!jsonMatch) return null

    const parsed = JSON.parse(jsonMatch[0])

    // Validate the parsed object
    if (!['BUY', 'SELL', 'HOLD'].includes(parsed.action)) return null
    if (typeof parsed.reason !== 'string') return null
    if (typeof parsed.confidence !== 'number' || parsed.confidence < 0 || parsed.confidence > 1)
      return null

    return {
      action: parsed.action,
      reason: parsed.reason,
      confidence: parsed.confidence,
    }
  } catch {
    return null
  }
}
