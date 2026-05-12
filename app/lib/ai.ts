import { google } from '@ai-sdk/google'
import { createGoogleGenerativeAI } from '@ai-sdk/google'

const googleAI = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})

export const geminiModel = googleAI('gemini-2.0-flash')

export const gemini = google('models/gemini-2.0-flash')
