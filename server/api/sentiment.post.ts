import { analyzeSentiment } from './sentiment'
import type { SentimentResult } from '#shared/types/sentiment'

export default defineEventHandler(async (event): Promise<SentimentResult> => {
  const body = await readBody(event)

  if (!body || typeof body.message !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Message is required',
    })
  }

  return analyzeSentiment(body.message)
})
