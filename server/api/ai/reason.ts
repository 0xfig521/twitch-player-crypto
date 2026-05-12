import { streamText } from 'ai'
import { google } from '@ai-sdk/google'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body || typeof body.prompt !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Prompt is required',
    })
  }

  const result = streamText({
    model: google('gemini-2.0-flash'),
    prompt: body.prompt,
  })

  return result.toDataStreamResponse()
})
