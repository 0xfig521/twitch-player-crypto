import { getPrice, DexScreenerError } from '../dexscreener'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const tokenAddress = query.tokenAddress as string

  if (!tokenAddress) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing tokenAddress parameter',
    })
  }

  try {
    const priceData = await getPrice(tokenAddress)

    return {
      success: true,
      data: priceData,
      timestamp: Date.now(),
    }
  } catch (error) {
    if (error instanceof DexScreenerError) {
      throw createError({
        statusCode: 500,
        statusMessage: error.message,
        data: { cause: error.cause?.message },
      })
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    })
  }
})
