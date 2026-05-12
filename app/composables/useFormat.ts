export const useFormat = () => {
  const formatAmount = (amount: number): string => {
    if (amount >= 1000000) {
      return (amount / 1000000).toFixed(2) + 'M'
    }
    if (amount >= 1000) {
      return (amount / 1000).toFixed(2) + 'K'
    }
    return amount.toFixed(2)
  }

  const formatCurrency = (value: number, decimals = 2): string => {
    return (
      '$' +
      value.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    )
  }

  const formatPercent = (value: number, decimals = 0): string => {
    return Math.round(value * Math.pow(10, decimals)) + '%'
  }

  return {
    formatAmount,
    formatCurrency,
    formatPercent,
  }
}
