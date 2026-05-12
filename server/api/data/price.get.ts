import { getPriceWithFallback } from './price'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const tokenAddress = query.token as string

  if (!tokenAddress) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing token address parameter',
    })
  }

  try {
    const priceData = await getPriceWithFallback(tokenAddress)
    return priceData
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to fetch price data',
    })
  }
})
